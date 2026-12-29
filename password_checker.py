"""Password strength checker. Runs locally; the password is never stored or sent."""
import math
import string
from getpass import getpass

COMMON = {"password", "123456", "123456789", "qwerty", "abc123", "password1",
          "111111", "letmein", "admin", "welcome", "iloveyou", "monkey"}


def check(password):
    """Return (rating, estimated_bits, tips). The bits are a rough upper bound."""
    groups = [(string.ascii_lowercase, "lowercase letters"),
              (string.ascii_uppercase, "uppercase letters"),
              (string.digits, "numbers"),
              (string.punctuation + " ", "symbols")]
    pool, tips = 0, []
    for chars, name in groups:
        if any(c in chars for c in password):
            pool += len(chars)
        else:
            tips.append(f"Add {name}.")
    if any(ord(c) > 127 for c in password):
        pool += 100
    bits = len(password) * math.log2(pool) if pool else 0
    if len(password) < 12:
        tips.insert(0, "Use at least 12 characters.")
    if password.lower() in COMMON:
        return "very weak", 0, ["This is a very common password. Choose another."]
    if len(set(password)) < 5 or bits < 40:
        return "weak", round(bits), tips
    if len(password) < 12 or bits < 70:
        return "okay", round(bits), tips
    return "strong", round(bits), tips


if __name__ == "__main__":
    rating, bits, tips = check(getpass("Password to check (hidden): "))
    print(f"Rating: {rating} (about {bits} bits at most)")
    for tip in tips:
        print("-", tip)
