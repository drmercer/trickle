import { HTMLAttributes } from 'react';
import s from './Icon.module.css';

// See base.astro where this font is included
// <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20,700,0,0" />
// library here: https://fonts.google.com/icons?icon.set=Material+Symbols&icon.style=Outlined

export enum IconName {
  PictureInPicture = 'pip',
  Add = 'add',
  PictureInPictureExit = 'pip_exit',
}

export interface IconProps extends HTMLAttributes<HTMLSpanElement> {
  name: IconName;
}

export function Icon({ name, className = '', ...props }: IconProps) {
  return (
    <span
      {...props}
      className={s.Icon + ' material-symbols-outlined ' + className}
    >
      {name}
    </span>
  );
}
