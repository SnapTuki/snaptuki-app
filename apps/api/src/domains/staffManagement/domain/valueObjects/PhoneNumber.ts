export class PhoneNumber {
  private constructor(private readonly storedValue: string) {}

  public static create(value: string) {
    const digits = value.replace(/[^\d+]/g, '');
    if (!/^\+?\d{7,15}$/.test(digits)) throw new Error('Invalid phone number.');
    return new PhoneNumber(digits);
  }

  public static restore(value: string) {
    return new PhoneNumber(value);
  }

  public get value() {
    return this.storedValue;
  }
}
