// HC-SR04 test: VCC->5V, Trig->D8, Echo->D9, GND->GND
const int TRIG = 8;
const int ECHO = 9;
// Round-trip microseconds per cm at ~20°C (343 m/s). Tune if readings are off vs a ruler.
const float US_PER_CM = 58.3;

void setup() {
  Serial.begin(9600);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
}

void loop() {
  unsigned long start = millis();

  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);

  unsigned long us = pulseIn(ECHO, HIGH, 30000UL);
  if (us == 0) {
    Serial.println("no echo");
  } else {
    Serial.print(us / US_PER_CM, 1);
    Serial.println(" cm");
  }

  while (millis() - start < 100) {}  // 10 Hz
}
