# Cirulla

La Cirulla, il gioco di carte genovese, da giocare sul cellulare contro il computer.

Si può giocare in due modi: da soli contro il computer (uno contro uno), oppure in coppia con un compagno computer contro due avversari computer. Le carte sono disegnate in stile genovese, si prende toccando le carte in tavola e la partita si salva da sola nel browser.

Il gioco è una pagina web statica senza dipendenze: basta aprire `index.html`, oppure pubblicarla con GitHub Pages.

`engine.js` contiene le regole, i punteggi e il giocatore computer; `cards.js` disegna le carte in SVG; `app.js` gestisce l'interfaccia. Con `node test/simula.js` il computer gioca 600 partite complete e controlla che i conti tornino.
