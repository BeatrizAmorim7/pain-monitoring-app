import React from "react";
import "./BodyZoneSVG.css";

// Posição de cada zona no desenho (vista de frente).
// O lado esquerdo do utente aparece à direita, como nas figuras clínicas.
const ZONAS = {
  head:              { cx: 100, cy: 23,  rx: 13, ry: 16, nome: "Cabeça" },
  "left-eye":        { cx: 105, cy: 20,  rx: 3,  ry: 2,  nome: "Olho esquerdo" },
  "right-eye":       { cx: 95,  cy: 20,  rx: 3,  ry: 2,  nome: "Olho direito" },
  "left-ear":        { cx: 115, cy: 23,  rx: 3,  ry: 5,  nome: "Ouvido esquerdo" },
  "right-ear":       { cx: 85,  cy: 23,  rx: 3,  ry: 5,  nome: "Ouvido direito" },
  nose:              { cx: 100, cy: 26,  rx: 3,  ry: 3,  nome: "Nariz" },
  mouth:             { cx: 100, cy: 32,  rx: 5,  ry: 2,  nome: "Boca" },
  neck:              { cx: 100, cy: 46,  rx: 7,  ry: 6,  nome: "Pescoço" },
  "left-shoulder":   { cx: 129, cy: 62,  rx: 8,  ry: 7,  nome: "Ombro esquerdo" },
  "right-shoulder":  { cx: 71,  cy: 62,  rx: 8,  ry: 7,  nome: "Ombro direito" },
  "left-arm":        { cx: 147, cy: 92,  rx: 5,  ry: 20, nome: "Braço esquerdo" },
  "right-arm":       { cx: 53,  cy: 92,  rx: 5,  ry: 20, nome: "Braço direito" },
  "left-elbow":      { cx: 149, cy: 112, rx: 5,  ry: 5,  nome: "Cotovelo esquerdo" },
  "right-elbow":     { cx: 51,  cy: 112, rx: 5,  ry: 5,  nome: "Cotovelo direito" },
  "left-hand":       { cx: 151, cy: 164, rx: 5,  ry: 9,  nome: "Mão esquerda" },
  "right-hand":      { cx: 49,  cy: 164, rx: 5,  ry: 9,  nome: "Mão direita" },
  chest:             { cx: 100, cy: 74,  rx: 24, ry: 11, nome: "Peito" },
  "left-lung":       { cx: 111, cy: 78,  rx: 9,  ry: 12, nome: "Pulmão esquerdo" },
  "right-lung":      { cx: 89,  cy: 78,  rx: 9,  ry: 12, nome: "Pulmão direito" },
  heart:             { cx: 105, cy: 82,  rx: 6,  ry: 6,  nome: "Coração" },
  abdomen:           { cx: 100, cy: 118, rx: 20, ry: 13, nome: "Abdómen" },
  stomach:           { cx: 107, cy: 100, rx: 8,  ry: 6,  nome: "Estômago" },
  liver:             { cx: 91,  cy: 98,  rx: 10, ry: 6,  nome: "Fígado" },
  spleen:            { cx: 117, cy: 98,  rx: 4,  ry: 6,  nome: "Baço" },
  pancreas:          { cx: 100, cy: 106, rx: 10, ry: 3,  nome: "Pâncreas" },
  "left-kidney":     { cx: 111, cy: 110, rx: 5,  ry: 7,  nome: "Rim esquerdo" },
  "right-kidney":    { cx: 89,  cy: 110, rx: 5,  ry: 7,  nome: "Rim direito" },
  intestine:         { cx: 100, cy: 128, rx: 15, ry: 9,  nome: "Intestino" },
  bladder:           { cx: 100, cy: 146, rx: 8,  ry: 5,  nome: "Bexiga" },
  spine:             { cx: 100, cy: 100, rx: 4,  ry: 46, nome: "Coluna" },
  back:              { cx: 100, cy: 88,  rx: 26, ry: 20, nome: "Costas" },
  "lower-back":      { cx: 100, cy: 128, rx: 24, ry: 11, nome: "Lombar" },
  torso:             { cx: 100, cy: 104, rx: 32, ry: 48, nome: "Tronco" },
  "left-leg":        { cx: 113, cy: 210, rx: 9,  ry: 44, nome: "Perna esquerda" },
  "right-leg":       { cx: 87,  cy: 210, rx: 9,  ry: 44, nome: "Perna direita" },
  "left-knee":       { cx: 112, cy: 214, rx: 7,  ry: 7,  nome: "Joelho esquerdo" },
  "right-knee":      { cx: 88,  cy: 214, rx: 7,  ry: 7,  nome: "Joelho direito" },
  "left-foot":       { cx: 115, cy: 288, rx: 9,  ry: 6,  nome: "Pé esquerdo" },
  "right-foot":      { cx: 85,  cy: 288, rx: 9,  ry: 6,  nome: "Pé direito" },
};

export default function BodyZoneSVG({ lastZone, width = 170 }) {
  const zona = ZONAS[lastZone];

  return (
    <div className="body-zone">
      <svg viewBox="0 0 200 300" className="body-zone-svg" style={{ width }} role="img"
           aria-label={zona ? `Zona de dor: ${zona.nome}` : "Sem zona de dor registada"}>
        <defs>
          <linearGradient id="bz-pele" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e3eaf2" />
            <stop offset="1" stopColor="#cdd8e4" />
          </linearGradient>
          <radialGradient id="bz-dor">
            <stop offset="0" stopColor="#ef5350" stopOpacity="0.9" />
            <stop offset="0.5" stopColor="#ef5350" stopOpacity="0.45" />
            <stop offset="1" stopColor="#ef5350" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Silhueta (proporções de cerca de oito cabeças de altura) */}
        <g fill="url(#bz-pele)" stroke="#aebdcc" strokeWidth="1.2" strokeLinejoin="round">
          {/* braços */}
          <path d="M74 55 Q55 57 53 78 L50 112 Q48 132 47 150 Q46 166 49 172 Q53 176 56 170 Q58 160 58 150 L61 116 L66 90 Z" />
          <path d="M126 55 Q145 57 147 78 L150 112 Q152 132 153 150 Q154 166 151 172 Q147 176 144 170 Q142 160 142 150 L139 116 L134 90 Z" />
          {/* pernas */}
          <path d="M70 138 Q66 170 72 210 L76 260 Q77 276 74 284 Q72 294 82 294 L90 294 Q93 286 92 274 L95 214 Q99 180 99 154 Z" />
          <path d="M130 138 Q134 170 128 210 L124 260 Q123 276 126 284 Q128 294 118 294 L110 294 Q107 286 108 274 L105 214 Q101 180 101 154 Z" />
          {/* tronco */}
          <path d="M86 52 Q100 50 114 52 L128 56 Q138 60 137 72 L133 92 Q128 104 125 112 Q127 126 131 140 Q130 150 122 155 Q112 158 100 158 Q88 158 78 155 Q70 150 69 140 Q73 126 75 112 Q72 104 67 92 L63 72 Q62 60 72 56 Z" />
          {/* pescoço e cabeça */}
          <path d="M93 38 L107 38 L108 53 Q100 56 92 53 Z" />
          <ellipse cx="100" cy="23" rx="15" ry="18.5" />
        </g>

        {/* Zona de dor: brilho à volta e centro mais forte */}
        {zona && (
          <g className="body-zone-dor">
            <ellipse cx={zona.cx} cy={zona.cy} rx={zona.rx + 10} ry={zona.ry + 8} fill="url(#bz-dor)" />
            <ellipse cx={zona.cx} cy={zona.cy} rx={Math.max(zona.rx * 0.5, 3)} ry={Math.max(zona.ry * 0.5, 3)}
                     fill="#e53935" opacity="0.85" />
          </g>
        )}
      </svg>

      <span className={zona ? "body-zone-label" : "body-zone-label vazio"}>
        {zona ? zona.nome : "Sem registos"}
      </span>
    </div>
  );
}
