import test from 'node:test'
import { checkWays } from '../helpers/waterworks-walk.mjs'

// The cable fills the jar of the lift, and with the handheld she fits through the grating of the gallery.
test('With handheld and cable she reaches what is open and can leave it again', () => {
  checkWays(['handheld', 'cable'], ['the Half Floor', 'the niche of the gallery'])
})
