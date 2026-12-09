import type { PhotoKey } from './content';

// 사진 크기와 흐림 자리표시(24px webp). 사진을 바꾸면 이 값을 다시 생성한다.
export const PHOTOS: Record<PhotoKey, { width: number; height: number; blurDataURL: string }> = {
  yard: {
    width: 2048,
    height: 1152,
    blurDataURL: 'data:image/webp;base64,UklGRogAAABXRUJQVlA4IHwAAADwAwCdASoYAA4APtFWo0uoJKMhsAgBABoJZQC7ACHWD3vzMCif3ciAAP7qkTPLbpsOFdlEIpkx+ueEX/6MeR52aGdDdnE9kXyBWafdIwgeT5jydqnYnaDCZ3kUcKGKIQnUElJ+RjJthNEE2xTH1zTtJ2NFzgWoQx++aOgA',
  },
  grapple: {
    width: 2048,
    height: 1365,
    blurDataURL: 'data:image/webp;base64,UklGRtIAAABXRUJQVlA4IMYAAABwBACdASoYABAAPtFUo0uoJKMhsAgBABoJQBjesXrcIEOzMxR2sXdGJgyMAAD+7Vv1WZ28AHa8e203hKFWFzo0ZjEaS/w1/C/OKFSjJKAJF4GSGy9IiGfpSqB5IyGi63BpUI9paubYOWHHOAtvQ79bvQtb/+IkoOksFe9xL1qDefUNrxpH9l8TUzW0/x8Zx5bvy8YhT9XEZdJe/1BWbLMjCwRHydrvP2kH6mLcB72oBqrN+TSxrlYbZMIjwbE7XH+X6TXAAAA=',
  },
  processing: {
    width: 2048,
    height: 1365,
    blurDataURL: 'data:image/webp;base64,UklGRrYAAABXRUJQVlA4IKoAAADwBACdASoYABAAPtFUo0uoJKMhsAgBABoJZwDE3agR/QtyLf6LGtL6SrLq8IM62oAAzXiLQUY8Jnh3GZU5kel8Nen4IWLbempdAIguOq1PDQtgU9iJa+hO6CnjE9VnyfzLm1OiTowAPWY3ZuSZXhuHbKBv/Baf+2i2spOzMQ9i8UtBLMqEMX/xJyVklKXSPhMkPJtrl3HMQP/5Wo1eaeTELG1CHLLlH40QAA==',
  },
  trucks: {
    width: 2048,
    height: 1365,
    blurDataURL: 'data:image/webp;base64,UklGRowAAABXRUJQVlA4IIAAAAAwBACdASoYABAAPtFUpEuoJKOhsAgBABoJaQAD5YoODbwyceYplGT7hkAA/uqByvfgugX+zjznQHc5legYSZiBot16+GaBj8jKDQT5S5VvmRQHGlLSFMHsvs4lXu9MTfuCEHte08sLFuNDQxcUFvzNmD9CTBkd9opOb0Tc9T5oAA==',
  },
  weighbridge: {
    width: 2048,
    height: 1365,
    blurDataURL: 'data:image/webp;base64,UklGRsYAAABXRUJQVlA4ILoAAABwBACdASoYABAAPtFUo0uoJKMhsAgBABoJZwDCh3gAmofKgoePgxK8TfwrAAD+yN2JvfRkmRpmTrBCQUjNcvW3ezhAlfjDcZ1wIJOZNIEhE48qJ8y+4ousHbo+GJFaPXO1WNBPKMNQpH5/3H015+dBn7DKxUSS+d1bSWUvICbyvq6wI8N+3K1130XI8xUyIc9A13J55jTp/HqR3PWgUpI5Hn0Yscr9v1QxxjYZDHA+kkqt4B4wi38AAAA=',
  },
  eaf: {
    width: 2048,
    height: 1152,
    blurDataURL: 'data:image/webp;base64,UklGRpgAAABXRUJQVlA4IIwAAABQBACdASoYAA4APtFUo0uoJKMhsAgBABoJZgC7ACFUoUVM7tJMkRFvh4fQAP70Kn1/4lrDmsfOtU4bPtVBGRMElR5uGTTtK7XZDuObDDheFDNvf36OJo6bo4xm8+nO9QgpLiTpTLNTlrLDkAsUR5f1NrbykpS03x0OU4YCoy7VQ+6KqboQQCMWRrgAAA==',
  },
  nonferrous: {
    width: 2048,
    height: 1365,
    blurDataURL: 'data:image/webp;base64,UklGRrIAAABXRUJQVlA4IKYAAABwBACdASoYABAAPtFUo0uoJKMhsAgBABoJZQC7ACL27q7CZh0mNnuBP1PNgAD+wGM+Eb7SPxpL4ss4DHq5LLleEwC4IiteOx9yu7uff8s3zmZOY+N+Gl3s22j9LXNXUM/HP+ZgpHl7JBpkm7KK/PE6YRE6z8Q8M6Gve1UPl5KacZBJIq1jWwWrpC6IZTm4l7obSeFHtwlsuRG/cCw2eUTJfRYdwAAA',
  },
  waste: {
    width: 2048,
    height: 1365,
    blurDataURL: 'data:image/webp;base64,UklGRrYAAABXRUJQVlA4IKoAAAAQBACdASoYABAAPtFUo0uoJKMhsAgBABoJZwAu/8Wxs3wDjufkiIpeAAD+6BUj4rpOPtjHDj9BoSZlEy96ttdRhY7f9C0bVLW0ynFDdojWgaR3uJUcWNpxlmpWkdUgC/6azx/tLsX6xK5cnz7pXCWNCWHy3ZF+5f6oJPU8aZOoRYzyEA3CTbx6mg/pjdD2lgoZZ0BmQiyIowqoMsM0ae/Z82Jhtdypxr6AAA==',
  },
  byproduct: {
    width: 2048,
    height: 1365,
    blurDataURL: 'data:image/webp;base64,UklGRrAAAABXRUJQVlA4IKQAAAAwBACdASoYABAAPtFUo0uoJKMhsAgBABoJZwAD5OGV87C4DmfwJmszzcwA/uGMuwz8idlnjnJduAHMYxB3vnXt5qLzfaYE4YCV74z/PVcENrkCYQJXCbrFRsJuwNascEQjrdL7OFJUhLqV+1z9CrNRJPJN192pUiIdGTRAb3eoDvlwD8giqv8ATBgoXBUrBN5J3fssf7TrfhzDKAu/sGmtO7AAAA==',
  },
  demolition: {
    width: 2048,
    height: 1365,
    blurDataURL: 'data:image/webp;base64,UklGRrwAAABXRUJQVlA4ILAAAACQBACdASoYABAAPtFUo0uoJKMhsAgBABoJZwAD5aHF7oE8cO9gcj5G7K+pmYAA/thwG2Ev2E3w5wU0lPmsHmOMz0nHkHlAucj2KfS1n+9SGWhZEbm8XViJcXU1S/QSp1uQIJQPLR8UqYNNEDc5AJaB5BRe9oDtVkH7lW9X+eWRGfQ3q4LVfq/vxe3Klak7Xohan2qmOMAj/A6qLQzmvTz91lCGYeQ8b9g1YKED1voAAA==',
  },
  aerial: {
    width: 2048,
    height: 1152,
    blurDataURL: 'data:image/webp;base64,UklGRsgAAABXRUJQVlA4ILwAAACQBACdASoYAA4APtFUo0uoJKMhsAgBABoJZwCdAYuamYwS/xRzE/Lf7ykEfAAA4f4Vchl4DgI0HthFhAlecg9YGOI4LjBLsT2rWcCfkSfJ4zXmBNFyTgGdoUkX484t9cW9zM1umXoNJ64eYFAmNMrJ7O6U9soW0N7mPGjdNsair5+IrkTIQ2b8Sb+Lg9UD/GxHiIyrycKShPxkjUGl0rrr0ISBs046urvaMKjOUpYFeHEPB5rfxSfxJZAAAA==',
  },
  turnings: {
    width: 2048,
    height: 1365,
    blurDataURL: 'data:image/webp;base64,UklGRpoAAABXRUJQVlA4II4AAADQBACdASoYABAAPtFUo0uoJKMhsAgBABoJZwDCgdwLeZ+zDOC2Q+R2XPrZ3ydQAAD+5ORiBRXILGduHpLl2X1fMKRLbFN8ChNlJq1axUuyWfX9oFbkf7IWERm1urR6wdHsQi9YafrrWVCc4LaEINWcAfHAzW8cTKtl5iShIxCFqKCeFaEaAIzkNZtkCaAA',
  },
  crew: {
    width: 2048,
    height: 1365,
    blurDataURL: 'data:image/webp;base64,UklGRpIAAABXRUJQVlA4IIYAAAAwBACdASoYABAAPtFWpEuoJKOhsAgBABoJYwC/OB6Mi61MzqkY+MwtxYAA/puGlmNc1hzazW+gSC9No/tJxBwHdSiA0qdnrjmQNWHX0ej+RmDNX+9dMR+8v16FALRh6HEOUdEmas2+7uX2XIrz9U2SVrZ/YLT9eaOZMJMN5F4GFTtFVUAAAA==',
  },
  magnet: {
    width: 2048,
    height: 1365,
    blurDataURL: 'data:image/webp;base64,UklGRqoAAABXRUJQVlA4IJ4AAACQBACdASoYABAAPtFUo0uoJKMhsAgBABoJZwCdAYxErUQ3lvWHi06rBrsXZKAA/plmUEst7wip87WTDCziJVCQRkHOnvF5WEJlqsYMpTn9DDOWOdq9E5+Vywd0/tFuRvMK0IZb7h1PWOOmFHsWUoexH96WYmdVtYclOUSPqq+yUz0Gj0gnhuMsMBjx9OEI79i7TyW1kQQZdj33htgAAA==',
  },
};

// 히어로 루프 영상. mobile은 데스크톱 루프의 4:5 크롭(864x1080, 가로 79% 지점 기준)이다.
export const HERO_VIDEO: {
  mp4: string;
  webm: string | null;
  mobile: string | null;
  poster: string;
} = {
  mp4: '/video/hero.mp4',
  webm: '/video/hero.webm',
  mobile: '/video/hero-mobile.mp4',
  poster: '/images/hero-poster.webp',
};

// 계량대 사진과 같은 구도의 선화(같은 픽셀 크기, 50% 겹침으로 정렬 확인함).
export const LINE_ART: { weighbridge: string | null } = {
  weighbridge: '/images/weighbridge-line.webp',
};
