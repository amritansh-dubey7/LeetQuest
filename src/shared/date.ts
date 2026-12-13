/** DD/MM/YY, whatever the browser's language is. */
export const formatDate = (time: number) =>
  new Date(time).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' });
