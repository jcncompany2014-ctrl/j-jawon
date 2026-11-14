import type { PhotoKey } from './content';

// 사진 크기와 흐림 자리표시. 사진을 바꾸면 scripts 대신 이 값을 다시 생성한다.
export const PHOTOS: Record<PhotoKey, { width: number; height: number; blurDataURL: string }> = {
  "yard": {
    "width": 2048,
    "height": 1152,
    "blurDataURL": "data:image/webp;base64,UklGRlwAAABXRUJQVlA4IFAAAADwAwCdASoYAA4APt1cpkyopSOiMAgBEBuJYwCdACHXjeqf2/6QgucIAPdm5DOi2GC0FEpABYkD4rETNzbj4DhlkREMA/Jd6FwicENq5OPwAA=="
  },
  "grapple": {
    "width": 2048,
    "height": 1536,
    "blurDataURL": "data:image/webp;base64,UklGRrAAAABXRUJQVlA4IKQAAAAwBQCdASoYABIAPt1orVCopaQiqAgBEBuJZQCuHApUWUdDZ8O8b7aasGoYs0x2tYIYQAD+q39mhuMWgV++vrQ8oUKe+u7SEgRMCHaJ86yDX8i3JcvbxwRdeyXpbvUpQ2R3Zqyu7XcU1B33ObdsfHyTpzLO0V5ozD8ReM7rUiz7/DAJdMpm5DjiyAIEnxhNFjAX/ur5W5srPiMwEdZGcOC/mM2EAA=="
  },
  "processing": {
    "width": 2048,
    "height": 1536,
    "blurDataURL": "data:image/webp;base64,UklGRq4AAABXRUJQVlA4IKIAAACwBACdASoYABIAPt1mq1CopSOiqAgBEBuJZwAAI28OTcm2fePFSDFzLy29dcNAAP5I+nlZqNBRCusgP0ls5PTHrL56+AjFyH80shPvV92rkpjceL5TCsNgJwyt0uY0gpfF+e0o7eqPd6lzxB9Ugtnovb85Cxo/iUIBBG0lp0UZZERSduYounIxASdmGFCX0Z/aSeup+btZDrpDNhOelCgAAAA="
  },
  "trucks": {
    "width": 2048,
    "height": 1536,
    "blurDataURL": "data:image/webp;base64,UklGRowAAABXRUJQVlA4IIAAAACwBACdASoYABIAPt1ipk2opaMiMBgIARAbiWcArAANwWXmROPulaOY2im5oPuAANnJHAGpvVG4z8HxPXa9ZPqmAHny6KoEn2Elg56wHlPIWqUCOYnsf2vrLXQ7PkdUDbptg7eTmhPRhIBsUQrrhlxeBqRGP1Jdt7bGegHSLHMAAA=="
  },
  "weighbridge": {
    "width": 1024,
    "height": 688,
    "blurDataURL": "data:image/webp;base64,UklGRsAAAABXRUJQVlA4ILQAAABwBACdASoYABAAPt1apkyopSOiMAgBEBuJZQDE2Yxi33s3MDW0Ufk4Ov4zwAD+7VreHu8TWQXhodwVrZx7i91s3QUSYS0X+ArQ8vSRekadS+zqP6P10lRY5DR1u2nixvrMsoEPzfnSgjyA0+8RvM4Mdv3nItn/0h9AkKqlClajsfbZmeVbfUQwTT0+06UtsQh6xNV23FUDCQrCC8tY5R2wJs2nglicxRzaAR7h7ySZMvGgAAA="
  },
  "eaf": {
    "width": 1344,
    "height": 752,
    "blurDataURL": "data:image/webp;base64,UklGRnQAAABXRUJQVlA4IGgAAACQBACdASoYAA0APt1cp00opSOiMAgBEBuJZgCdMoLT9A498YWqLWp0eginZgAA/vQlIn0nLQ6+KvTRwDrmbwkvD2X5x4FXk/xj1B35yE4S5DRsJg+zqxz05RSVyaDDYCfj9j0b/GAAAA=="
  },
  "nonferrous": {
    "width": 1024,
    "height": 688,
    "blurDataURL": "data:image/webp;base64,UklGRpAAAABXRUJQVlA4IIQAAADwAwCdASoYABAAPt1apkyopSOiMAgBEBuJQBOgBBpKKscGx7WFGjyAAP3jZHTBzHYHcKViu8M/z1qApEaqdXOzzWhyiWfelBRRb+ckhOGD0wEDOMGbqQwYZfWmiyoZApb4rkFph/5EBLQn6XsRa2VMyVWb2WUYKrr4g5HwiCK4EQ9gAAA="
  },
  "waste": {
    "width": 1024,
    "height": 688,
    "blurDataURL": "data:image/webp;base64,UklGRq4AAABXRUJQVlA4IKIAAACwBACdASoYABAAPt1apkyopSOiMAgBEBuJZQDChagR/ArfhKlcufbeTrg+5lCgAP7I/K3WidFM94u7DkxaLeJZMXE6TUd8/Zy9SwD1cBXqWEb59Fd1jXDKrwLKXMscEU66F1j7yORw/iHPgkZUZUcwZ6LVytEhusBJu7j8F6OwwFlDUXQAh1Hrne1ITNECalzhf6mYT6GBVQwEDhKdQrdXgAA="
  },
  "byproduct": {
    "width": 1024,
    "height": 688,
    "blurDataURL": "data:image/webp;base64,UklGRn4AAABXRUJQVlA4IHIAAACwAwCdASoYABAAPt1apkyopSOiMAgBEBuJaQAAYdgkdU26x4bVAAD+2EFmSbrYkGH8WOqZaJ8DO+NLItdi5hW4mSkn9LN9JcfXtgAEzdHM/q6ZYoMaXgrvUvYJDOV3i0usWNeyD4Rt69rHffgcNQCAAAA="
  },
  "demolition": {
    "width": 1024,
    "height": 688,
    "blurDataURL": "data:image/webp;base64,UklGRpwAAABXRUJQVlA4IJAAAADQAwCdASoYABAAPt1apkyopSOiMAgBEBuJZQDG9CBgyICc8G5gTWAA/uxT++ypaPXbbS8VVWlDnxEDHPJfIpJ3AUmLD4hF3WdF7PBUMUTsFAZD8Gs1LFkCdKb94N0ohYKznOgWS4fbsOARL+y153uy+1bht32g83oSbDgfWttNollbrREtW27pDTDKSb3DAAA="
  }
};
