import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, sendPasswordResetEmail, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { firebaseConfig } from './firebase-config.js';
import { setScene } from './effects.js';
import { startMusic, stopMusic } from './music.js';

const $ = id => document.getElementById(id);
const auth = getAuth(initializeApp(firebaseConfig));
const POEM = `Kuch dost zindagi mein khaas ban jaate hain,
Kuch yaadein dil ke paas reh jaati hain.
Waqt badal jata hai, log badal jaate hain,
Lekin kuch dosti ke ehsaas hamesha reh jaate hain. 🥀`;

let user, ready = false, signingUp = false, typer;

// ---------- Routing and page protection ----------
function typePoem() {
  const chars = Array.from(POEM), el = $('poem');
  let i = 0;
  clearInterval(typer);
  el.textContent = ''; el.setAttribute('aria-label', POEM); el.classList.add('typing');
  typer = setInterval(() => {
    el.textContent += chars[i++];
    if (i === chars.length) { clearInterval(typer); el.classList.remove('typing'); }
  }, 60);
}

function route() {
  if (!ready) return;
  let page = location.hash.slice(1);
  if (!['login', 'greeting', 'thanks'].includes(page)) page = 'login';
  const allowed = !user ? 'login' : page === 'login' ? 'greeting' : page;
  if (allowed !== page || location.hash !== '#' + allowed) history.replaceState(null, '', '#' + allowed);
  $('loading').hidden = true;
  document.querySelectorAll('.page').forEach(s => { s.hidden = s.id !== allowed; s.classList.remove('leaving'); });
  $('mute').hidden = $('logout').hidden = !user;
  setScene(allowed);
  clearInterval(typer);
  if (allowed === 'greeting') typePoem();
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
onAuthStateChanged(auth, u => { user = u; ready = true; if (!u) stopMusic(); route(); });

document.querySelectorAll('[data-go]').forEach(btn => btn.addEventListener('click', () => {
  btn.closest('.page').classList.add('leaving');
  setTimeout(() => { location.hash = btn.dataset.go; }, 450);
}));
// Covers returning visitors who are already signed in.
document.addEventListener('click', () => { if (user) startMusic(); });

// ---------- Authentication ----------
const errors = {
  'auth/invalid-credential': 'Email or password is incorrect. Try again or reset your password.',
  'auth/email-already-in-use': 'This email already has an account. Log in instead.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/weak-password': 'Use a password with at least 6 characters.',
  'auth/popup-closed-by-user': 'Google sign-in was closed before finishing.',
  'auth/popup-blocked': 'Allow pop-ups for this site, then try again.',
  'auth/unauthorized-domain': 'Add this domain under Firebase Authentication > Settings > Authorized domains.',
  'auth/too-many-requests': 'Too many attempts. Wait a little, then try again.'
};
const say = text => { $('msg').textContent = text; };

async function run(task) {
  say('');
  const buttons = [$('google'), $('submit')];
  buttons.forEach(b => b.disabled = true);
  try { await task(); }
  catch (e) { say(errors[e.code] || `Something went wrong (${e.code}). Check your Firebase setup.`); }
  finally { buttons.forEach(b => b.disabled = false); }
}

$('google').addEventListener('click', () => { startMusic(); run(() => signInWithPopup(auth, new GoogleAuthProvider())); });
$('form').addEventListener('submit', e => {
  e.preventDefault();
  startMusic();
  const action = signingUp ? createUserWithEmailAndPassword : signInWithEmailAndPassword;
  run(async () => { await action(auth, $('email').value.trim(), $('password').value); $('password').value = ''; });
});
$('forgot').addEventListener('click', () => {
  if (!$('email').value || !$('email').checkValidity()) { say('Enter your email above first.'); return $('email').focus(); }
  run(async () => {
    await sendPasswordResetEmail(auth, $('email').value.trim());
    say('If an account exists for this email, a reset link is on its way. Check spam too.');
  });
});
$('toggle').addEventListener('click', () => {
  const show = $('password').type === 'password';
  $('password').type = show ? 'text' : 'password';
  $('toggle').textContent = show ? 'Hide' : 'Show';
  $('toggle').setAttribute('aria-pressed', show);
});
$('mode').addEventListener('click', () => {
  signingUp = !signingUp;
  $('submit').textContent = signingUp ? 'Create account' : 'Login';
  $('mode').textContent = signingUp ? 'Have an account? Log in' : 'New here? Create an account';
  $('password').autocomplete = signingUp ? 'new-password' : 'current-password';
  $('forgot').hidden = signingUp;
  say('');
});
$('logout').addEventListener('click', () => signOut(auth));
