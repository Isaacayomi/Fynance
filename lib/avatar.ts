const PERSON_IMAGE_COUNT = 15;

function hashString(value: string) {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }

  return hash;
}

export function getPersonImageSrc(seed: string, fallbackIndex = 0) {
  const normalizedSeed = seed.trim().toLowerCase();
  const hashedValue = normalizedSeed ? hashString(normalizedSeed) : fallbackIndex;
  const imageIndex = (hashedValue % PERSON_IMAGE_COUNT) + 1;

  return `/assets/images/Person-${imageIndex}.jpg`;
}
