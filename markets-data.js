// FakeBet — Auth & User Profile Management

const STARTING_BALANCE_CENTS = 100000; // $1,000 fake dollars

const Auth = {
  current: null,  // firebase user object
  profile: null,  // firestore profile doc data
  _listeners: [],

  onChange(cb) { this._listeners.push(cb); },

  _emit() {
    for (const cb of this._listeners) {
      try { cb(this.current, this.profile); } catch (e) { console.error(e); }
    }
  },

  async signInWithGoogle() {
    if (!window.FIREBASE_CONFIGURED) {
      Toast.error("Firebase isn't set up. Edit js/firebase-config.js — see README.");
      return;
    }
    try {
      await fbAuth.signInWithPopup(fbProvider);
    } catch (e) {
      console.error(e);
      Toast.error(e.message || "Sign-in failed");
    }
  },

  async signOut() {
    await fbAuth.signOut();
    this.current = null;
    this.profile = null;
    this._emit();
    window.location.href = 'index.html';
  },

  async ensureProfile(user) {
    const ref = fbDb.collection('users').doc(user.uid);
    const snap = await ref.get();
    if (snap.exists) {
      return snap.data();
    }
    // First sign-in: create profile with no username yet
    const newProfile = {
      uid: user.uid,
      displayName: user.displayName || 'New Trader',
      email: user.email || null,
      photoURL: user.photoURL || null,
      username: null, // user picks on first launch
      usernameLower: null,
      balance: STARTING_BALANCE_CENTS,
      created: firebase.firestore.FieldValue.serverTimestamp(),
      positions: {}, // { [marketId]: { yes: qty, no: qty, avgYes, avgNo, costBasis } }
      stats: { trades: 0, won: 0, lost: 0, profitCents: 0 },
    };
    await ref.set(newProfile);
    return newProfile;
  },

  async refreshProfile() {
    if (!this.current) return null;
    const snap = await fbDb.collection('users').doc(this.current.uid).get();
    this.profile = snap.data();
    this._emit();
    return this.profile;
  },

  async setUsername(username) {
    if (!this.current) throw new Error("Not signed in");
    const clean = (username || '').trim();
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(clean)) {
      throw new Error("3-20 characters, letters/numbers/underscores only");
    }
    const lower = clean.toLowerCase();
    const usernameRef = fbDb.collection('usernames').doc(lower);
    const userRef = fbDb.collection('users').doc(this.current.uid);

    // Reserve username atomically
    await fbDb.runTransaction(async (tx) => {
      const existing = await tx.get(usernameRef);
      if (existing.exists && existing.data().uid !== this.current.uid) {
        throw new Error("That username is taken");
      }
      // Free old username if any
      if (this.profile?.usernameLower && this.profile.usernameLower !== lower) {
        const oldRef = fbDb.collection('usernames').doc(this.profile.usernameLower);
        tx.delete(oldRef);
      }
      tx.set(usernameRef, { uid: this.current.uid, username: clean });
      tx.update(userRef, { username: clean, usernameLower: lower });
    });
    await this.refreshProfile();
  },

  /** Look up a profile by exact username (case-insensitive). */
  async findByUsername(username) {
    const lower = (username || '').trim().toLowerCase();
    if (!lower) return null;
    const unameSnap = await fbDb.collection('usernames').doc(lower).get();
    if (!unameSnap.exists) return null;
    const uid = unameSnap.data().uid;
    const profileSnap = await fbDb.collection('users').doc(uid).get();
    return profileSnap.exists ? profileSnap.data() : null;
  },

  /** Search usernames by prefix. Up to `limit` results. */
  async searchUsernames(prefix, limit = 10) {
    const lower = (prefix || '').trim().toLowerCase();
    if (!lower) return [];
    const end = lower + '\uf8ff';
    const snap = await fbDb.collection('usernames')
      .orderBy(firebase.firestore.FieldPath.documentId())
      .startAt(lower)
      .endAt(end)
      .limit(limit)
      .get();
    const usernames = snap.docs.map(d => d.data());
    // Fetch profiles for ranking
    const profiles = [];
    for (const u of usernames) {
      const p = await fbDb.collection('users').doc(u.uid).get();
      if (p.exists) profiles.push(p.data());
    }
    return profiles;
  },

  /** Top traders leaderboard (by balance + open position value, server side just balance for simplicity). */
  async getLeaderboard(limit = 50) {
    const snap = await fbDb.collection('users')
      .orderBy('balance', 'desc')
      .limit(limit)
      .get();
    return snap.docs.map(d => d.data()).filter(p => p.username); // exclude users without usernames
  },
};

// Wire up auth listener (only if Firebase is configured)
if (window.FIREBASE_CONFIGURED) {
  fbAuth.onAuthStateChanged(async (user) => {
    Auth.current = user;
    if (user) {
      Auth.profile = await Auth.ensureProfile(user);
    } else {
      Auth.profile = null;
    }
    Auth._emit();
  });
}

window.Auth = Auth;
window.STARTING_BALANCE_CENTS = STARTING_BALANCE_CENTS;
