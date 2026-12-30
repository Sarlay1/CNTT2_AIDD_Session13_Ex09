import assert from 'node:assert/strict';
import {afterEach, beforeEach, describe, it} from 'node:test';
import {startServer} from './server-helper.js';

const booking = {
  roomId: 1, owner: 'An', title: 'Họp nhóm', date: '2099-05-06', startTime: '09:00', endTime: '10:00',
};

describe('Booking API characterization', () => {
  let server;
  beforeEach(async () => {
    server = await startServer();
  });
  afterEach(async () => {
    await server.stop();
  });

  const post = (fields = {}) => server.api('/api/bookings', {
    method: 'POST', body: JSON.stringify({...booking, ...fields}),
  });
  const list = async () => {
    const {status, body} = await server.api('/api/bookings?owner=An');
    assert.equal(status, 200);
    return body;
  };

  it('accepts POST cancel without a body and returns no new IDs on retry', async () => {
    assert.equal((await post()).status, 201);
    const [{id}] = await list();
    const cancel = () => server.api(`/api/bookings/${id}/cancel`, {method: 'POST'});
    const result = {ok: true, id, status: 'cancelled'};
    assert.deepEqual(await cancel(), {status: 200, body: {...result, cancelledIds: [id]}});
    assert.deepEqual(await cancel(), {status: 200, body: {...result, cancelledIds: []}});
    assert.deepEqual((await list()).map(row => row.status), ['cancelled']);
  });

  it('rejects a fully conflicting series even with skipConflicts enabled', async () => {
    const series = {repeatWeekly: true, weeks: 2};
    assert.equal((await post(series)).status, 201);
    const before = await list();
    assert.equal(before.length, 2);
    assert.deepEqual(await post({...series, skipConflicts: true}), {
      status: 409, body: {error: 'Tất cả các tuần được chọn đều đã có lịch đặt'},
    });
    assert.deepEqual(await list(), before);
  });

  it('keeps the booking unchanged when PATCH reschedule receives malformed JSON', async () => {
    assert.equal((await post()).status, 201);
    const before = await list();
    const response = await server.api(`/api/bookings/${before[0].id}/reschedule`, {
      method: 'PATCH', body: '{bad',
    });
    assert.deepEqual(response, {status: 400, body: {error: 'Dữ liệu không hợp lệ'}});
    assert.deepEqual(await list(), before);
  });

  it('filters by owner and sorts by date, start time and then ID', async () => {
    for (const fields of [
      {title: 'Ngày sau', date: '2099-05-07', startTime: '07:00'},
      {title: 'Cùng giờ A', roomId: 2},
      {title: 'Cùng giờ B', roomId: 1},
      {title: 'Sớm nhất', startTime: '08:00', endTime: '09:00'},
      {title: 'Người khác', owner: 'Lan', roomId: 3},
    ]) {
      assert.equal((await post(fields)).status, 201);
    }
    assert.deepEqual((await list()).map(row => row.title), ['Sớm nhất', 'Cùng giờ A', 'Cùng giờ B', 'Ngày sau']);
  });
});
