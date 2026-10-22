/* 메인 화면 우측 상단 고정 상태 정보 (#solar-info, 5줄; 평소 숨김 / 태양 hover 시 표시 — CSS). 표시 문자열은 state 객체에서 만든다 — 값이 null 이면 '--'.
 * 값은 server.py 의 GET /api/solar (https://wiki.0makes0.com/server 프록시) 를 60초마다 읽어 채운다. 실패하면 직전 값을 유지한다 (처음부터 실패면 '--').
 * 수동 갱신: window.PlantTreeSolarStatus.update({ batteryPercent: 82, powerWatts: 35, cloudCover: '맑음(0%)' }) */
(function () {
  'use strict';
  const info = document.getElementById('solar-info');
  if (!info) return;
  if (new URLSearchParams(location.search).has('lab')) { info.remove(); return; }   // Layout Lab(admin iframe)에는 표시하지 않는다
  const text = document.createElement('span'); text.className = 'solar-info-text'; info.appendChild(text);   // 배경은 이 span(글씨 영역)에만 깐다
  const state = { batteryPercent: null, powerWatts: null, cloudCover: null, latitude: 37.493423, longitude: 126.834054 };
  const has = (v) => v !== null && v !== undefined && v !== '';
  const val = (v, unit) => (has(v) ? v : '--') + (unit ? ' ' + unit : '');

  function render() {
    const s = state;
    text.textContent = [
      '배터리 남은 용량: ' + val(s.batteryPercent, '%'),
      '전기 사용: ' + val(s.powerWatts, 'Watt'),
      '날씨: ' + val(s.cloudCover),
      '위도: ' + val(s.latitude),
      '경도: ' + val(s.longitude),
    ].join('\n');
  }

  async function poll() {
    try {
      const res = await fetch('/api/solar', { cache: 'no-store' });
      const j = await res.json();
      if (!res.ok || !j.ok) throw new Error('solar status unavailable');
      const d = j.status;
      state.batteryPercent = has(d.battery) ? d.battery : null;
      state.powerWatts = has(d.powerConsumption) ? d.powerConsumption : null;
      state.cloudCover = has(d.forecast) ? d.forecast : null;
      if (has(d.latitude)) state.latitude = d.latitude;
      if (has(d.longitude)) state.longitude = d.longitude;
      render();
    } catch (e) { /* 직전 값 유지 */ }
  }

  window.PlantTreeSolarStatus = { update(patch) { Object.assign(state, patch); render(); }, state };
  render();
  poll(); setInterval(poll, 60000);
})();
