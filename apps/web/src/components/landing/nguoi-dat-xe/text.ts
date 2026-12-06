/** Nối chữ cuối với chữ liền trước bằng dấu cách không ngắt (bảng viết `&nbsp;` để dòng cuối không còn một chữ). */
export function nbspLast(text: string) {
  return text.replace(/ (\S+)$/, " $1");
}
