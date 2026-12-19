/** Person — the one character component films use: 3D volume (default, Person3D) or the kept 2D flat-sheet card (Person2D),
 *  chosen per film with `characters: 'flat'` in its FilmDef. */
import React, { createContext, useContext } from 'react';
import { Person3D, type Person3DProps } from './Person3D';
import { Person2D } from './Person2D';

export type CharStyle = 'volume' | 'flat';
export const CharStyleCtx = createContext<CharStyle>('volume');
export const Person: React.FC<Person3DProps> = (p) => (useContext(CharStyleCtx) === 'flat' ? <Person2D {...p} /> : <Person3D {...p} />);
