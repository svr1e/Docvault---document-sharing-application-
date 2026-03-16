import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

const firebaseConfig = {
    apiKey: "AIzaSyAX_b3XZlVHkzPDZHyw3BmCEUJu0weFPsE",
    authDomain: "docvault-6e41f.firebaseapp.com",
    projectId: "docvault-6e41f",
    storageBucket: "docvault-6e41f.firebasestorage.app",
    messagingSenderId: "214322734034",
    appId: "1:214322734034:web:d0a5b9a036328ed3bede0b",
    measurementId: "G-29NC3XFVTY"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: 'select_account' });

export const signInWithGoogle = () => signInWithPopup(auth, provider);
