# Testklausur Mathematik 1, Teil Prof. Filz
**Determinanten, Matrizen, Lineare Gleichungssysteme**

| | |
|---|---|
| **Bearbeitungszeit** | 30 Minuten |
| **Punkte** | 30 |
| **Hilfsmittel** | Taschenrechner (Casio FX-85MS / FX-85DE Plus / FX-87DE Plus 2), sonst keine |
| **Hinweis** | Ergebnisse ohne erkennbaren Rechenweg werden nicht anerkannt. |

Alle Aufgaben stammen aus den Unterlagen von Prof. Filz (Klausur 9.2.2024 und Vorlesungsfolien).

---

## 1. Determinanten

**Aufgabe 1 (4 Punkte)**
Berechnen Sie die Determinante mit dem Entwicklungssatz von Laplace, Entwicklung nach der **2. Zeile**:

$$D = \begin{vmatrix} 4 & 3 & -1 \\ -4 & 7 & 9 \\ 2 & 8 & 6 \end{vmatrix}$$

**Aufgabe 2 (4 Punkte)**
Für welche Werte von λ verschwindet die Determinante der Matrix A (d. h. det A = 0)?

$$A = \begin{pmatrix} \lambda+1 & 0 & 4 \\ 1 & 1-\lambda & 1 \\ -4 & 0 & 1-\lambda \end{pmatrix}$$

---

## 2. Matrizen

**Aufgabe 3 (2 Punkte)**
Für die folgenden beiden Matrizen A und B ist das Produkt **Aᵀ · B** zu berechnen. Nutzen Sie das Falk-Schema.

$$A = \begin{pmatrix} 2 & 3 \\ 4 & 9 \\ 1 & 7 \end{pmatrix} \qquad B = \begin{pmatrix} 1 & 0 \\ 5 & 2 \\ 9 & 1 \end{pmatrix}$$

**Aufgabe 4 (3 Punkte)**
Bestimmen Sie den Rang der folgenden Matrix **mittels Unterdeterminanten** (andere Lösungswege werden nicht bewertet):

$$A = \begin{pmatrix} 4 & 4 & 4 & 4 \\ 2 & 2 & 3 & -1 \\ 0 & 0 & -1 & 3 \end{pmatrix}$$

**Aufgabe 5 (3 Punkte)**
Prüfen Sie, ob die inverse Matrix A⁻¹ zu A existiert, und berechnen Sie diese **mittels Adjunkten**. Es gilt a, b, c ≠ 0.

$$A = \begin{pmatrix} 0 & 0 & a \\ 0 & b & 0 \\ c & 0 & 0 \end{pmatrix}$$

---

## 3. Lineare Gleichungssysteme

**Aufgabe 6 (5 Punkte)**
Lösen Sie das Gleichungssystem mit der **Cramerschen Regel** (Determinanten nach Sarrus):

$$\begin{aligned} 3x_1 - 3x_2 + x_3 &= 0 \\ 4x_2 - x_3 &= 5 \\ 2x_1 - 2x_2 + x_3 &= 1 \end{aligned}$$

**Aufgabe 7 (5 Punkte)**
Lösen Sie das Gleichungssystem mit dem **Gaußschen Algorithmus** (obere Dreiecksmatrix, dann Rückwärtseinsetzen):

$$\begin{aligned} 2x_1 + x_2 - 3x_3 &= -11 \\ 5x_1 - 2x_2 - x_3 &= 12 \\ -x_1 + 7x_2 + 5x_3 &= -3 \end{aligned}$$

**Aufgabe 8 (4 Punkte)**
Ist das folgende Gleichungssystem lösbar? Begründen Sie Ihre Antwort über den **Rang** von A und (A|c).

$$\begin{aligned} 3x_1 - 4x_2 &= 2 \\ -x_1 + 5x_2 &= 4 \\ 5x_1 + 2x_2 &= 12 \end{aligned}$$

---

| Aufgabe | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | **Σ** |
|---|---|---|---|---|---|---|---|---|---|
| Punkte | /4 | /4 | /2 | /3 | /3 | /5 | /5 | /4 | **/30** |
