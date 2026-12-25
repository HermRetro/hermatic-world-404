// Everybody who can be asked for by name.
import { ash } from './ash.js'
import { beekeeper, hob } from './beekeeper.js'
import { cal } from './cal.js'
import { clockmaker, mott } from './clockmaker.js'
import { counter } from './counter.js'
import { diver } from './diver.js'
import { fen } from './fen.js'
import { ferryman } from './ferryman.js'
import { keeper } from './keeper.js'
import { luz } from './luz.js'
import { mender } from './mender.js'
import { netboy } from './netboy.js'
import { ori } from './ori.js'
import { postman } from './postman.js'
import { sol } from './sol.js'
import { station } from './station.js'
import { toma } from './toma.js'
import { vane, gauge } from './vane-and-gauge.js'
import { wyn } from './wyn.js'
import { burl, inspector, pipkin, pupil, sheep } from './animals.js'
import { bear, marten, rabbit } from './forest.js'
import { dot, etta } from './grand.js'
import { curator, delve, foreman, moles, nurse } from './moles.js'
import { gentleman, lady, sailor, widow } from './passengers.js'
import { amble, hodge, maybe, stranger, visitor } from './strangers.js'
import { forecaster, odile, otis, presenter, quizmaster } from './townsfolk.js'
import { children } from './children.js'
import { una } from './una.js'

export const looks = {
  ferryman,
  station,
  postman,
  counter,
  beekeeper,
  netboy,
  vane,
  gauge,
  diver,
  clockmaker,
  mender,
  keeper,
  toma,
  fen,
  ash,
  ori,
  cal,
  wyn,
  luz,
  sol,
  hob,
  mott,
  una,
  otis,
  odile,
  maybe,
  stranger,
  visitor,
  amble,
  hodge,
  forecaster,
  presenter,
  quizmaster,
  gentleman,
  lady,
  sailor,
  widow,
  potted: children[0],
  pigtails: children[1],
  kite: children[2],
  inspector,
  burl,
  pipkin,
  pupil,
  sheep,
  bear,
  marten,
  rabbit,
  delve,
  curator,
  foreman,
  nurse,
  digger: moles[0],
  gardener: moles[1],
  carpenter: moles[2],
  etta,
  dot,
}
// The same people by what they are called.
Object.assign(looks, {
  ren: looks.diver,
  osa: looks.ferryman,
  ada: looks.vane,
  bram: looks.gauge,
  nell: looks.mender,
  pim: looks.postman,
})
