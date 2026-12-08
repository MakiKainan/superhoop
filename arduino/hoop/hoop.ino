// Superhoop basket detector: prints "SCORE" once per ball through the hoop.
// Wiring: VCC->5V, Trig->D8, Echo->D9, GND->GND.
// Sensor sits on the rim looking across it (22 cm kids' hoop). Only something
// within SCORE_CM of the sensor counts, so hands or people in front don't score.

const int TRIG = 8;
const int ECHO = 9;
const float US_PER_CM = 58.3;            // round-trip us per cm at ~20°C
const unsigned long TIMEOUT_US = 25000;  // ~4 m, the sensor's max range
const float FAR_CM = 100;                // no echo, or anything past this, counts as empty

// Tuning knobs. Watch arduino/ultrasonic_test readings with a ball in the hoop to pick them.
const float SCORE_CM = 10;      // ball = anything closer than this. Rim is 22 cm, so a hand at the rim's edge or beyond is ignored
const float REARM_CM = 13;      // must read past this before the next ball can count (hysteresis)
const unsigned long PING_MS = 25;  // shorter catches faster balls, but too short picks up echoes of the last ping
const int HITS_NEEDED = 2;      // consecutive close readings, rejects single-ping noise

struct Detector {
  int hits = 0;
  bool armed = true;

  // Feed one reading; true exactly once per ball. Re-arms only once the hoop
  // reads clearly empty again, so a slow ball or swinging net can't double-count.
  bool step(float cm) {
    if (cm < SCORE_CM) {
      if (armed && ++hits >= HITS_NEEDED) {
        armed = false;
        return true;
      }
    } else {
      hits = 0;
      if (cm > REARM_CM) armed = true;
    }
    return false;
  }
};

Detector det;

float readCm() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);

  unsigned long us = pulseIn(ECHO, HIGH, TIMEOUT_US);
  float cm = us / US_PER_CM;
  return (us == 0 || cm > FAR_CM) ? FAR_CM : cm;
}

// Runs canned readings through the real Detector: <10 is "ball", >13 is "empty".
int countScores(const float* readings, int n) {
  Detector d;
  int scores = 0;
  for (int i = 0; i < n; i++) scores += d.step(readings[i]);
  return scores;
}
#define SCORES(a) countScores(a, sizeof(a) / sizeof(a[0]))

bool selfTest() {
  const float oneBall[] = {22, 22, 6, 5, 6, 22, 22};
  const float blip[] = {22, 6, 22, 22};
  const float ballSitting[] = {22, 6, 6, 6, 6, 6, 6};
  const float twoBalls[] = {22, 6, 6, 22, 6, 6, 22};
  const float netWobble[] = {22, 6, 6, 11, 6, 6, 22};  // never clearly empty between
  const float handInFront[] = {22, 20, 15, 12, 11, 15, 22, 60, 60};  // hand at/past the rim
  return SCORES(oneBall) == 1 && SCORES(blip) == 0 && SCORES(ballSitting) == 1 &&
         SCORES(twoBalls) == 2 && SCORES(netWobble) == 1 && SCORES(handInFront) == 0;
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);

  // None of these lines score; the app only counts lines starting with SCORE.
  Serial.println(selfTest() ? "SELFTEST:OK" : "SELFTEST:FAIL");
  Serial.println("DEVICE:BASKETBALL_HOOP_V1");
  Serial.println("SYSTEM:READY");
}

void loop() {
  unsigned long start = millis();
  if (det.step(readCm())) Serial.println("SCORE");
  while (millis() - start < PING_MS) {}
}
