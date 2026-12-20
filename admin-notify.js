/* أكاديمية ميدليكسيس — إشعارات + ملف الطالب (لوحة الأدمن) */
(function () {
  if (window.__mdxAdmNotify) return; window.__mdxAdmNotify = 1;
  var API = window.MEDLEXIS_API || '';
  function tok() { try { return localStorage.getItem('mdx-admin-token') || localStorage.getItem('mdx-mydrosy-token') || ''; } catch (e) { return ''; } }
  function post(body) {
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
      .then(function (r) { return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (e) { return { ok: false, error: 'parse' }; } });
  }
  function call(name, data) {
    var T = tok();
    if (!T) return Promise.resolve({ ok: false, error: 'auth' });
    return post({ action: 'admin', token: T, do: name, data: data || {} }).then(function (r) {
      if (r && r.error === 'unknown') return post({ action: name, token: T, data: data || {} });
      return r;
    });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function rowsOf(r) {
    if (!r) return [];
    if (Array.isArray(r)) return r;
    var k = ['rows', 'items', 'events', 'list', 'data'];
    for (var i = 0; i < k.length; i++) if (Array.isArray(r[k[i]])) return r[k[i]];
    return [];
  }
  var CSS = '#mdx-nb{position:fixed;left:12px;bottom:64px;z-index:99995;display:flex;align-items:center;gap:6px;border:0;border-radius:14px;padding:11px 14px;background:#0d2f4f;color:#fff;font-family:inherit;font-weight:800;font-size:13px;box-shadow:0 10px 24px -14px rgba(13,47,79,.9);cursor:pointer;}'
    + '#mdx-nb .bd{min-width:20px;height:20px;border-radius:10px;background:#1d5fd0;color:#fff;font-size:11.5px;display:inline-flex;align-items:center;justify-content:center;padding:0 5px;}'
    + '#mdx-nb .bd[hidden]{display:none;}'
    + '#mdx-nv{position:fixed;inset:0;z-index:99996;background:#f4f7fb;display:none;overflow:auto;direction:rtl;font-family:inherit;}'
    + '#mdx-nv.on{display:block;}'
    + '#mdx-nv .hd{position:sticky;top:0;background:#0d2f4f;color:#fff;display:flex;align-items:center;gap:10px;padding:12px 14px;}'
    + '#mdx-nv .hd b{flex:1;font-size:15px;}'
    + '#mdx-nv .hd button{border:0;border-radius:10px;padding:8px 12px;background:rgba(255,255,255,.16);color:#fff;font-family:inherit;font-weight:800;font-size:12.5px;cursor:pointer;}'
    + '#mdx-nv .wr{padding:12px;max-width:640px;margin:0 auto;}'
    + '#mdx-nv .it{background:#fff;border:1px solid #dbe6f2;border-radius:14px;padding:11px 12px;margin-bottom:9px;box-shadow:0 8px 20px -18px rgba(13,47,79,.5);cursor:pointer;}'
    + '#mdx-nv .it.unread{border-color:#1d5fd0;background:#f7fbff;}'
    + '#mdx-nv .t1{font-weight:900;color:#0d2f4f;font-size:13.5px;margin-bottom:4px;}'
    + '#mdx-nv .t2{color:#5a6b7d;font-size:12px;line-height:1.7;}'
    + '#mdx-nv .tag{display:inline-block;background:#eef3fa;color:#1d5fd0;border-radius:8px;padding:2px 8px;font-size:11.5px;font-weight:800;margin-inline-end:6px;}'
    + '#mdx-nv .kv{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid #eef2f7;font-size:13px;}'
    + '#mdx-nv .kv span:first-child{color:#5a6b7d;}'
    + '#mdx-nv .kv span:last-child{font-weight:800;color:#0d2f4f;text-align:left;direction:ltr;}'
    + '#mdx-nv .code{direction:ltr;font-weight:900;letter-spacing:1px;background:#eef3fa;border-radius:8px;padding:3px 8px;}'
    + '#mdx-nv img.pf{width:100%;border-radius:12px;margin-top:10px;border:1px solid #dbe6f2;}'
    + '#mdx-nv .cp{border:0;border-radius:9px;padding:6px 10px;background:#1d5fd0;color:#fff;font-family:inherit;font-weight:800;font-size:12px;cursor:pointer;margin-inline-start:8px;}'
    + '#mdx-nv .em{color:#5a6b7d;font-size:13px;text-align:center;padding:24px 8px;}';
  function css() { if (document.getElementById('mdx-nvcss')) return; var s = document.createElement('style'); s.id = 'mdx-nvcss'; s.textContent = CSS; document.head.appendChild(s); }
  var VIEW = null;
  function view() {
    if (VIEW) return VIEW;
    css();
    VIEW = document.createElement('div'); VIEW.id = 'mdx-nv';
    VIEW.innerHTML = '<div class="hd"><b id="mdx-nv-t">الإشعارات</b><button type="button" id="mdx-nv-x">رجوع</button></div><div class="wr" id="mdx-nv-b"></div>';
    document.body.appendChild(VIEW);
    VIEW.querySelector('#mdx-nv-x').onclick = function () { VIEW.classList.remove('on'); try { history.replaceState(null, '', location.pathname); } catch (e) {} };
    return VIEW;
  }
  function body() { return view().querySelector('#mdx-nv-b'); }
  function title(t) { view().querySelector('#mdx-nv-t').textContent = t; }
  function copyText(v) {
    var t = String(v || '');
    var fb = function () { try { var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); } catch (e) {} };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).catch(fb); else fb();
  }
  var TYPE = { register: 'تسجيل جديد', activate: 'تفعيل كود', proof: 'صورة تحويل', visit: 'زيارة', live: 'دخول لايف', order: 'طلب جديد', payment: 'دفع', session: 'حصة', panel: 'لوحة', test: 'اختبار' };
  function openList() {
    var v = view(); v.classList.add('on'); title('الإشعارات');
    body().innerHTML = '<div class="em">بنحمّل…</div>';
    call('events', { limit: 80 }).then(function (r) {
      var rows = rowsOf(r);
      if (!rows.length) { body().innerHTML = '<div class="em">' + (r && r.error === 'auth' ? 'سجّل دخول الأدمن الأول.' : 'مفيش إشعارات لسه.') + '</div>'; return; }
      var html = '';
      rows.forEach(function (e, i) {
        var type = String(e.event || e.type || '');
        var read = e.read === true || e.read === 1 || e.read === '1';
        html += '<div class="it' + (read ? '' : ' unread') + '" data-serial="' + esc(e.serial || '') + '">'
          + '<div class="t1"><span class="tag">' + esc(TYPE[type] || type || 'حدث') + '</span>' + esc(e.name || '') + '</div>'
          + '<div class="t2">' + (e.serial ? 'سيريال: ' + esc(e.serial) + ' · ' : '') + (e.course ? esc(e.course) + ' · ' : '') + (e.amount ? esc(e.amount) + ' · ' : '') + esc(e.ts || e.time || e.created_at || '') + '</div></div>';
      });
      body().innerHTML = html;
      Array.prototype.forEach.call(body().querySelectorAll('.it'), function (el) {
        el.onclick = function () { var s = el.getAttribute('data-serial'); if (s) openRecord(s); };
      });
      call('eventsmark', {}).catch(function () {});
      refreshBadge();
    }).catch(function () { body().innerHTML = '<div class="em">مش قادرين نجيب الإشعارات.</div>'; });
  }
  function kv(k, v, raw) { return '<div class="kv"><span>' + k + '</span><span>' + (raw || esc(v || '—')) + '</span></div>'; }
  function openRecord(serial) {
    var v = view(); v.classList.add('on'); title('ملف الطالب');
    try { history.replaceState(null, '', location.pathname + '#student=' + encodeURIComponent(serial)); } catch (e) {}
    body().innerHTML = '<div class="em">بنحمّل…</div>';
    call('studentrec', { serial: serial }).then(function (r) {
      var d = (r && (r.row || r.student || r.record)) || (r && r.serial ? r : null);
      if (!d) { body().innerHTML = '<div class="em">' + (r && r.error === 'auth' ? 'سجّل دخول الأدمن الأول.' : 'مفيش بيانات للطالب ده.') + '</div>'; return; }
      var st = String(d.status || '');
      var stTxt = st === 'approved' ? 'مفعّل' : (st === 'rejected' ? 'مرفوض' : (st === 'code_sent' ? 'اتبعت الكود' : 'بانتظار الدفع'));
      var code = String(d.code || '');
      var html = '<div class="it" style="cursor:default">'
        + kv('الاسم', d.name) + kv('السيريال', d.serial) + kv('الموبايل', d.phone)
        + kv('الكورس', d.course_name || d.course) + (d.level ? kv('المستوى', d.level) : '') + kv('الحالة', stTxt)
        + kv('المبلغ', d.amount)
        + (code ? kv('كود التفعيل', code, '<span class="code">' + esc(code) + '</span><button class="cp" type="button" id="mdx-nv-cp">نسخ</button>') : '')
        + kv('تاريخ التسجيل', d.created_at) + kv('تاريخ التفعيل', d.activated_at)
        + (d.proof_url || d.proof_thumb ? '<img class="pf" src="' + esc(d.proof_url || d.proof_thumb) + '" alt="صورة التحويل">' : '<div class="t2" style="margin-top:10px;">مفيش صورة تحويل.</div>')
        + '</div>';
      body().innerHTML = html;
      var cp = body().querySelector('#mdx-nv-cp');
      if (cp) cp.onclick = function () { copyText(code); cp.textContent = 'تم النسخ'; setTimeout(function () { cp.textContent = 'نسخ'; }, 1500); };
    }).catch(function () { body().innerHTML = '<div class="em">مش قادرين نجيب الملف.</div>'; });
  }
  function refreshBadge() {
    var b = document.getElementById('mdx-nb'); if (!b) return;
    call('events', { limit: 1 }).then(function (r) {
      var n = Number((r && (r.unread || r.unreadCount || r.count)) || 0);
      var bd = b.querySelector('.bd');
      if (!bd) return;
      if (n > 0) { bd.textContent = n > 99 ? '99+' : String(n); bd.hidden = false; } else { bd.hidden = true; }
    }).catch(function () {});
  }
  function mount() {
    if (!API || !tok()) return;
    css();
    if (!document.getElementById('mdx-nb')) {
      var b = document.createElement('button'); b.id = 'mdx-nb'; b.type = 'button';
      b.innerHTML = '<span>إشعارات</span><span class="bd" hidden>0</span>';
      b.onclick = openList;
      document.body.appendChild(b);
    }
    refreshBadge();
    var m = (location.hash || '').match(/student=([^&]+)/);
    if (m) openRecord(decodeURIComponent(m[1]));
  }
  var tries = 0;
  var t = setInterval(function () { tries++; if (tok() || tries > 40) { clearInterval(t); mount(); } }, 500);
  window.addEventListener('hashchange', function () { var m = (location.hash || '').match(/student=([^&]+)/); if (m) openRecord(decodeURIComponent(m[1])); });
})();
