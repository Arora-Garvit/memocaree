/* Account-scoped local storage. Nothing is persisted until a user signs in. */
(function () {
    const rawUser = localStorage.getItem('memocare_current_user');
    let user = null;
    try { user = rawUser ? JSON.parse(rawUser) : null; } catch (_) { user = null; }
    function accountPrefix() {
        let activeUser = null;
        try { activeUser = JSON.parse(localStorage.getItem('memocare_current_user') || 'null'); } catch (_) { activeUser = null; }
        const accountId = activeUser && activeUser.email ? encodeURIComponent(activeUser.email.trim().toLowerCase()) : null;
        return accountId ? `memocare_account:${accountId}:` : null;
    }

    window.memoAccount = {
        user,
        get isSignedIn() { return Boolean(accountPrefix()); },
        getJSON(key, fallback) {
            const prefix = accountPrefix();
            if (!prefix) return fallback;
            try {
                const stored = localStorage.getItem(prefix + key);
                return stored ? JSON.parse(stored) : fallback;
            } catch (_) { return fallback; }
        },
        get(key, fallback = null) {
            const prefix = accountPrefix();
            return prefix ? (localStorage.getItem(prefix + key) ?? fallback) : fallback;
        },
        setJSON(key, value) {
            const prefix = accountPrefix();
            if (!prefix) return false;
            localStorage.setItem(prefix + key, JSON.stringify(value));
            return true;
        },
        set(key, value) {
            const prefix = accountPrefix();
            if (!prefix) return false;
            localStorage.setItem(prefix + key, value);
            return true;
        },
        language() {
            return this.get('preferredLanguage', 'en') === 'hi' ? 'hi' : 'en';
        },
        setLanguage(language) {
            return this.set('preferredLanguage', language === 'hi' ? 'hi' : 'en');
        },
        configureSpeech(utterance, hindi = this.language() === 'hi') {
            if (!utterance) return utterance;
            if (hindi) {
                utterance.lang = 'hi-IN';
                const hindiVoice = speechSynthesis.getVoices().find(voice => /^hi(?:-|_)/i.test(voice.lang));
                if (hindiVoice) utterance.voice = hindiVoice;
                utterance.rate = 0.9;
                utterance.pitch = 1;
            } else {
                utterance.lang = 'en-US';
                const voices = speechSynthesis.getVoices();
                const femaleVoiceNames = ['samantha', 'kathy', 'sandy', 'shelley', 'karen', 'ava', 'jenny', 'zira', 'aria', 'victoria', 'moira', 'tessa', 'fiona'];
                const femaleVoice = voices.find(voice => /^en(?:-|_)/i.test(voice.lang) && /^samantha(?:\s|$)/i.test(voice.name)) || femaleVoiceNames
                    .map(name => voices.find(voice => /^en(?:-|_)/i.test(voice.lang) && voice.name.toLowerCase().includes(name)))
                    .find(Boolean) || voices.find(voice => /^en(?:-|_)/i.test(voice.lang));
                if (femaleVoice) utterance.voice = femaleVoice;
                utterance.rate = 0.98;
                utterance.pitch = 1;
            }
            utterance.volume = 1;
            return utterance;
        },
        speak(englishText, hindiText) {
            if (!('speechSynthesis' in window)) return null;
            const hindi = this.language() === 'hi';
            const utterance = new SpeechSynthesisUtterance(hindi && hindiText ? hindiText : englishText);
            this.configureSpeech(utterance, hindi);
            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(utterance);
            return utterance;
        },
        gameSpeak(englishText) {
            const text = String(englishText || '');
            const fixed = {
                'New memory game started. Match the pairs!': 'नया मेमोरी गेम शुरू हुआ है। एक जैसे जोड़े मिलाइए।',
                'Great match!': 'बहुत अच्छा! सही जोड़ा मिला।',
                'Congratulations! You won the game!': 'बधाई हो! आप खेल जीत गए हैं।',
                'Emergency activated': 'आपातकालीन सहायता सक्रिय कर दी गई है।',
                'Piece placed correctly!': 'टुकड़ा सही जगह रखा गया है।',
                'Wrong position, try again': 'यह सही जगह नहीं है। फिर से कोशिश करें।',
                'Congratulations! You solved the puzzle!': 'बधाई हो! आपने पहेली पूरी कर ली है।',
                'New puzzle! Drag pieces to the correct spots on the grid.': 'नई पहेली शुरू हुई है। टुकड़ों को ग्रिड में सही जगह पर खींचें।',
                'Jigsaw puzzle. Drag each piece from the right side to its matching spot on the grid.': 'जिगसॉ पहेली। दाईं तरफ के हर टुकड़े को ग्रिड में उसकी सही जगह पर खींचें।',
                'Not a word, try again': 'यह शब्द नहीं है। फिर से कोशिश करें।',
                'New word search puzzle': 'नई शब्द खोज पहेली शुरू हुई है।',
                'Congratulations! You win! Amazing job!': 'बधाई हो! आप जीत गए हैं। बहुत बढ़िया!',
                'You lost. Better luck next time!': 'इस बार आप नहीं जीत पाए। अगली बार शुभकामनाएँ!',
                'Game over! No more numbers!': 'खेल खत्म हो गया है। अब कोई नंबर बाकी नहीं है।',
                'New game started! Good luck!': 'नया खेल शुरू हुआ है। शुभकामनाएँ!',
                'Welcome to Bingo! Click Call Number to start.': 'बिंगो में आपका स्वागत है। शुरू करने के लिए नंबर बुलाएँ दबाएँ।'
            };
            let hindiText = fixed[text];
            if (!hindiText) {
                let match = text.match(/^Found (.+)!$/);
                if (match) hindiText = `शब्द मिल गया: ${match[1]}।`;
                match = text.match(/^Number (\d+)$/);
                if (match) hindiText = `नंबर ${match[1]}।`;
                match = text.match(/^You marked (\d+)$/);
                if (match) hindiText = `आपने नंबर ${match[1]} चुना है।`;
                match = text.match(/^Number (\d+) hasn't been called yet$/);
                if (match) hindiText = `नंबर ${match[1]} अभी नहीं बुलाया गया है।`;
            }
            return this.speak(text, hindiText || text);
        },
        gameText(englishText) {
            if (this.language() !== 'hi') return englishText;
            const text = String(englishText || '');
            const translations = {
                'Perfect memory! You win!': 'बहुत बढ़िया याददाश्त! आप जीत गए!',
                'Congratulations! You found all words!': 'बधाई हो! आपने सभी शब्द ढूँढ लिए हैं!',
                'Emergency!': 'आपातकाल!',
                'Emergency! Help is on the way.': 'आपातकाल! सहायता रास्ते में है।',
                'Called numbers: none yet': 'अभी कोई नंबर नहीं बुलाया गया है',
                'Called numbers: ': 'बुलाए गए नंबर: ',
                'YOU WIN!': 'आप जीत गए!',
                'YOU LOSE': 'आप नहीं जीते',
                'CONGRATULATIONS!': 'बधाई हो!',
                'BETTER LUCK NEXT TIME!': 'अगली बार शुभकामनाएँ!',
                'PERFECT PUZZLE SOLVING!': 'आपने पहेली शानदार ढंग से पूरी की!',
                'Play Again': 'फिर से खेलें',
                'Try Again': 'फिर से कोशिश करें'
            };
            if (translations[text]) return translations[text];
            if (text.startsWith('Called numbers: ')) return `बुलाए गए नंबर: ${text.slice('Called numbers: '.length)}`;
            return text;
        }
    };

    // Ask the browser to load its installed voices as soon as the site starts,
    // so the first announcement can use Samantha instead of a fallback voice.
    if ('speechSynthesis' in window) {
        window.speechSynthesis.getVoices();
        window.speechSynthesis.addEventListener('voiceschanged', () => window.speechSynthesis.getVoices());
    }

    // Load the shared language/voice controls on every page that uses account data.
    if (!document.querySelector('script[src$="language-accessibility.js"]')) {
        const accessibility = document.createElement('script');
        accessibility.src = 'language-accessibility.js';
        document.head.appendChild(accessibility);
    }
})();
