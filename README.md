# Cirulla

La Cirulla, il gioco di carte genovese, da giocare sul cellulare contro il computer.

Si può giocare in due modi: da soli contro il computer (uno contro uno), oppure in coppia con un compagno computer contro due avversari computer. Le carte sono disegnate in stile genovese, si prende toccando le carte in tavola e la partita si salva da sola nel browser.

Il gioco è una pagina web statica senza dipendenze: basta aprire `index.html`, oppure pubblicarla con GitHub Pages.

`engine.js` contiene le regole, i punteggi e il giocatore computer; `cards.js` disegna le carte in SVG; `app.js` gestisce l'interfaccia. Con `node test/simula.js` il computer gioca 600 partite complete e controlla che i conti tornino.

## King

Nella stessa app c'è anche il King, a quattro giocatori con 52 carte: si sceglie il gioco nella pagina d'apertura. Mazzi, sfondi, suoni e livello sono in comune, le partite e le statistiche restano separate.

All'apertura una pagina illustrata (`intro.js`) fa scegliere il gioco.

`king-engine.js` contiene regole, punteggi e giocatore computer; `king.js` gestisce il tavolo e i pannelli. Con `node test/king.js` il computer gioca migliaia di partite e controlla che la somma dei punteggi faccia sempre zero.
