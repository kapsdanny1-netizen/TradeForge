import {test} from 'node:test';
import assert from 'node:assert/strict';
import {safeNext} from '../lib/supabase/config';
test('only redirects to known workspace paths',()=>{
 assert.equal(safeNext('/portfolio'),'/portfolio');assert.equal(safeNext('/terminal'),'/terminal');
 for(const value of [null,'','https://example.com','//example.com','/\\example.com','/terminal?x=1','/api/quotes'])assert.equal(safeNext(value),'/terminal');
});
