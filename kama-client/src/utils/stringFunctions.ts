export const toCapitalFirst = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1);
};

export const toTitleForm = (str: string): string => {
  return str.split(/\s+/).map(toCapitalFirst).join(' ');
};
