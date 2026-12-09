export const defaultLocale = 'zh-CN' as const;
export const locales = [defaultLocale] as const;
export function isSupportedLocale(locale: string) {
  return locales.some((item) => item === locale);
}
