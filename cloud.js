/* ============================================================
   CLOUD SYNC (SUPABASE AUTH + POSTGRES RLS) — FICHA DE ARSENAL
   ============================================================ */

(() => {
  const SUPABASE_URL = 'https://iyizhwdoqhtteqrkxcyb.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_AYw9DyFJ9ZMv3OtI1LlUoQ_Uc6Z2LVH';
  const TABLE = 'arsenal_sheets';

  let client = null;
  let currentUser = null;
  let saveTimer = null;
  let isSyncing = false;
  let lastSyncedAt = null;
  let lastCloudTimestamp = null;

  let callbacks = {
    getState: () => null,
    applyCloudState: () => {},
    onStatusChange: () => {},
    onToast: () => {}
  };

  function init(cb) {
    callbacks = { ...callbacks, ...cb };

    if (!window.supabase || !window.supabase.createClient) {
      updateStatus('offline', 'Sem conexão');
      return;
    }

    client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });

    client.auth.getSession().then(({ data }) => {
      handleSession(data?.session || null, true);
    });

    client.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        handleSession(session, event === 'SIGNED_IN');
      } else if (event === 'SIGNED_OUT') {
        handleSession(null, false);
      }
    });

    // Pull latest cloud state when returning to the tab (e.g., switching PC <-> phone)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && currentUser && !isSyncing) {
        pullFromCloud(true);
      }
    });

    window.addEventListener('online', () => {
      if (currentUser) {
        pushToCloud(callbacks.getState());
      }
    });
  }

  function updateStatus(status, label) {
    callbacks.onStatusChange({
      status,
      label,
      user: currentUser,
      lastSyncedAt
    });
  }

  async function handleSession(session, shouldSync) {
    currentUser = session?.user || null;
    if (!currentUser) {
      lastSyncedAt = null;
      lastCloudTimestamp = null;
      updateStatus('signed_out', 'Entrar');
      return;
    }

    updateStatus('syncing', 'Sincronizando...');
    if (shouldSync) {
      await syncOnLogin();
    } else {
      updateStatus('synced', 'Salvo');
    }
  }

  async function syncOnLogin() {
    if (!client || !currentUser) return;
    isSyncing = true;
    updateStatus('syncing', 'Sincronizando...');

    try {
      const { data, error } = await client
        .from(TABLE)
        .select('data, updated_at')
        .eq('user_id', currentUser.id)
        .maybeSingle();

      if (error) throw error;

      const localState = callbacks.getState();
      const localTs = localState?.localUpdatedAt ? new Date(localState.localUpdatedAt).getTime() : 0;

      if (data && data.data && Object.keys(data.data).length > 0) {
        const cloudTs = data.updated_at ? new Date(data.updated_at).getTime() : 0;
        lastCloudTimestamp = cloudTs;

        // If cloud is newer OR local hasn't been modified yet, pull cloud
        if (cloudTs >= localTs || localTs === 0) {
          callbacks.applyCloudState(data.data);
          lastSyncedAt = new Date(data.updated_at);
          updateStatus('synced', 'Salvo');
          callbacks.onToast('☁️ Ficha carregada da nuvem!');
        } else {
          // Local has newer unsynced edits -> push them
          await pushToCloud(localState);
        }
      } else {
        // First time syncing this account -> push current local sheet
        await pushToCloud(localState);
        callbacks.onToast('☁️ Ficha sincronizada com a nuvem!');
      }
    } catch (err) {
      console.error('Cloud sync error:', err);
      updateStatus('error', 'Offline');
    } finally {
      isSyncing = false;
    }
  }

  async function pullFromCloud(silent = false) {
    if (!client || !currentUser || isSyncing) return;
    isSyncing = true;
    if (!silent) updateStatus('syncing', 'Buscando...');

    try {
      const { data, error } = await client
        .from(TABLE)
        .select('data, updated_at')
        .eq('user_id', currentUser.id)
        .maybeSingle();

      if (error) throw error;

      if (data && data.data && Object.keys(data.data).length > 0) {
        const cloudTs = data.updated_at ? new Date(data.updated_at).getTime() : 0;
        const localState = callbacks.getState();
        const localTs = localState?.localUpdatedAt ? new Date(localState.localUpdatedAt).getTime() : 0;

        if (!silent || (cloudTs > localTs && cloudTs !== lastCloudTimestamp)) {
          lastCloudTimestamp = cloudTs;
          callbacks.applyCloudState(data.data);
          lastSyncedAt = new Date(data.updated_at);
          if (!silent) callbacks.onToast('☁️ Ficha atualizada da nuvem!');
        }
      }
      updateStatus('synced', 'Salvo');
    } catch (err) {
      console.error('Cloud pull error:', err);
      updateStatus('error', 'Offline');
    } finally {
      isSyncing = false;
    }
  }

  async function pushToCloud(stateObj) {
    if (!client || !currentUser || !stateObj) return;
    isSyncing = true;
    updateStatus('syncing', 'Salvando...');

    try {
      const { data, error } = await client
        .from(TABLE)
        .upsert(
          {
            user_id: currentUser.id,
            data: stateObj
          },
          { onConflict: 'user_id' }
        )
        .select('updated_at')
        .single();

      if (error) throw error;

      lastSyncedAt = data?.updated_at ? new Date(data.updated_at) : new Date();
      lastCloudTimestamp = lastSyncedAt.getTime();
      updateStatus('synced', 'Salvo');
    } catch (err) {
      console.error('Cloud push error:', err);
      updateStatus('error', 'Offline');
    } finally {
      isSyncing = false;
    }
  }

  function schedulePush(stateObj) {
    if (!client || !currentUser) return;
    updateStatus('syncing', 'Salvando...');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      pushToCloud(stateObj);
    }, 850);
  }

  async function signIn(email, password) {
    if (!client) return { error: 'Serviço de nuvem indisponível no momento.' };
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) return { error: translateAuthError(error.message) };
    return { user: data.user };
  }

  async function signUp(email, password) {
    if (!client) return { error: 'Serviço de nuvem indisponível no momento.' };
    const { data, error } = await client.auth.signUp({ email, password });
    if (error) return { error: translateAuthError(error.message) };

    // If Supabase didn't return a session (e.g. confirm email disabled or existing user), try instant login
    if (!data.session) {
      const loginRes = await client.auth.signInWithPassword({ email, password });
      if (!loginRes.error && loginRes.data?.session) {
        return { user: loginRes.data.user, needsConfirmation: false };
      }
      if (loginRes.error && loginRes.error.message.toLowerCase().includes('email not confirmed')) {
        return { user: data.user, needsConfirmation: true };
      }
      return { error: translateAuthError(loginRes.error?.message || 'Não foi possível entrar automaticamente.') };
    }

    return { user: data.user, needsConfirmation: false };
  }

  async function signOut() {
    if (!client) return;
    clearTimeout(saveTimer);
    await client.auth.signOut();
    callbacks.onToast('Desconectado. Seus dados continuam salvos localmente.');
  }

  function translateAuthError(msg = '') {
    const m = msg.toLowerCase();
    if (m.includes('invalid login credentials')) return 'E-mail ou senha incorretos.';
    if (m.includes('email not confirmed')) return 'Confirme seu e-mail antes de entrar (verifique sua caixa de entrada).';
    if (m.includes('user already registered')) return 'Este e-mail já possui conta. Use a aba "Entrar".';
    if (m.includes('password should be at least')) return 'A senha precisa ter pelo menos 6 caracteres.';
    if (m.includes('unable to validate email')) return 'Digite um e-mail válido.';
    return msg || 'Erro ao autenticar. Tente novamente.';
  }

  window.ArsenalCloud = {
    init,
    schedulePush,
    pushToCloud,
    pullFromCloud,
    signIn,
    signUp,
    signOut,
    getUser: () => currentUser
  };
})();
