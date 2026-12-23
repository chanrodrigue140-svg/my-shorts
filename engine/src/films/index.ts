/** Every film the "Film" composition can render. A new film = one file in src/films/ + one line here. */
import type { FilmDef } from '../film/film';
import test_sala from './test_sala';
import demo_sermon from './demo_sermon';
import demo_tindahan from './demo_tindahan';
import demo_gabi from './demo_gabi';
import demo_flat from './demo_flat';
import look_rooms2 from './look_rooms2';
import look_hair from './look_hair';
import inaapi from './inaapi';
import carlo from './carlo';
import ethan from './ethan';
import ethan_thumb from './ethan_thumb';
import lolo from './lolo';
import lolo_thumb from './lolo_thumb';
import janitor from './janitor';
import janitor_thumb from './janitor_thumb';
import vanessa from './vanessa';
import vanessa_thumb from './vanessa_thumb';
import ana from './ana';
import ana_thumb from './ana_thumb';
import salamin from './salamin';
import salamin_thumb from './salamin_thumb';
import katok from './katok';
import katok_thumb from './katok_thumb';
import bakod from './bakod';
import bakod_thumb from './bakod_thumb';

export const FILMS: Record<string, FilmDef> = { test_sala, demo_sermon, demo_tindahan, demo_gabi, demo_flat, look_rooms2, look_hair, inaapi, carlo, ethan, ethan_thumb, lolo, lolo_thumb, janitor, janitor_thumb, vanessa, vanessa_thumb, ana, ana_thumb, salamin, salamin_thumb, katok, katok_thumb, bakod, bakod_thumb };
