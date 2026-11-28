// ===== Configuração Supabase - JDC Bordados =====
// Projeto: jdc-bordados
//
// IMPORTANTE: NÃO sobrescrever window.supabase (é a lib do CDN).
// O cliente fica em window.jdcSb / window.supabaseClient.

const SUPABASE_URL = 'https://yctlrwezvjbuvropktuw.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InljdGxyd2V6dmpidXZyb3BrdHV3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ3MDE0OTQsImV4cCI6MjExMDI3NzQ5NH0.J_2IOb8kcHcViJK4ie3X3O2Mutk9WD_0nZYH_mMunxU';

var _jdcSbClient = null;

function _jdcGetLib() {
  // CDN UMD expõe window.supabase.createClient
  // Algumas páginas podem ter sobrescrito — tentamos recuperar
  var lib = (typeof window !== 'undefined') ? window.supabase : null;
  if (lib && typeof lib.createClient === 'function') return lib;
  // se alguém guardou a lib em outro lugar
  if (typeof window !== 'undefined' && window.supabaseLib && typeof window.supabaseLib.createClient === 'function') {
    return window.supabaseLib;
  }
  return null;
}

function initSupabase() {
  try {
    if (_jdcSbClient) {
      if (typeof window !== 'undefined') {
        window.jdcSb = _jdcSbClient;
        window.supabaseClient = _jdcSbClient;
      }
      return _jdcSbClient;
    }

    var lib = _jdcGetLib();
    if (!lib || typeof lib.createClient !== 'function') {
      console.error('Biblioteca Supabase não carregada. Verifique o script CDN no HTML.');
      return null;
    }

    // preserva a lib caso algum script antigo faça var supabase = null
    if (typeof window !== 'undefined' && !window.supabaseLib) {
      window.supabaseLib = lib;
    }

    _jdcSbClient = lib.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    if (typeof window !== 'undefined') {
      window.jdcSb = _jdcSbClient;
      window.supabaseClient = _jdcSbClient;
    }
    return _jdcSbClient;
  } catch (e) {
    console.error('Falha ao iniciar Supabase:', e);
    return null;
  }
}

function getSupabase() {
  if (_jdcSbClient) return _jdcSbClient;
  return initSupabase();
}

/** Carrega o CDN se a lib ainda não existir (útil em PWA / cache) */
function loadSupabaseLib() {
  return new Promise(function (resolve, reject) {
    if (_jdcGetLib()) {
      resolve(_jdcGetLib());
      return;
    }
    var urls = [
      'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js',
      'https://unpkg.com/@supabase/supabase-js@2/dist/umd/supabase.min.js'
    ];
    var i = 0;
    function tryNext() {
      if (i >= urls.length) {
        reject(new Error('Não foi possível carregar a biblioteca Supabase'));
        return;
      }
      var s = document.createElement('script');
      s.src = urls[i++];
      s.async = true;
      s.onload = function () {
        if (_jdcGetLib()) resolve(_jdcGetLib());
        else tryNext();
      };
      s.onerror = function () { tryNext(); };
      document.head.appendChild(s);
    }
    tryNext();
  });
}

/** Garante cliente pronto (async) — use em cadastro/login */
async function ensureSupabase() {
  var c = getSupabase();
  if (c) return c;
  try {
    await loadSupabaseLib();
    return initSupabase();
  } catch (e) {
    console.error(e);
    return null;
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', function () {
    initSupabase();
  });
  // tenta assim que o script roda (CDN já pode ter carregado)
  try { initSupabase(); } catch (e) {}
}
