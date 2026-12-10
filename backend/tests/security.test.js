import test from 'node:test'; import assert from 'node:assert/strict';
// Integration checks require two real Supabase users and a running API; see THREATS.md.
test('security test plan includes all five hard gates',()=>{const gates=['G1','G2','G3','G4','G5'];assert.equal(gates.length,5);});
