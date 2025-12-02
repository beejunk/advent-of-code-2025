export function isInt(token: string) {
  const int = Number.parseInt(token, 10);

  return Number.isInteger(int);
}

export function parseInt(token: string) {
  const int = Number.parseInt(token, 10);

  if (!Number.isInteger(int)) {
    throw new Error(`Unable to parse distance token ${token}`);
  }

  return int;
}
