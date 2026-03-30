export const generateRandomName = () => {
  const names = ["CoolTiger", "FastLion", "SilentWolf", "CrazyEagle"];
  const randomNum = Math.floor(Math.random() * 1000);
  const randomName = names[Math.floor(Math.random() * names.length)];
  return `${randomName}${randomNum}`;
};
