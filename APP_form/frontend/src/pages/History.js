import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../config";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { IconHappy, IconNeutral, IconConcerned, IconSad } from "../components/IconsPHQ";
import "../components/IconsPHQ.css";
import BodyZoneSVG from "../components/BodyZoneSVG";
import Sidebar from "../components/Sidebar";
import Modal from "./Modal";
import PainForm from "./PainForm";
import MedicationForm from "./MedicationForm";

import {
  Chart as ChartJS,
  LineElement,
  ArcElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
  BarElement
} from 'chart.js';
import { Bar, Pie, Line } from "react-chartjs-2";

ChartJS.register(
  ArcElement,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  Title,
  BarElement
);


function respostaParaNumero(resposta, campo) {
  if (campo === "life_difficulty") {
    if (resposta === "Not difficult at all") return 0;
    if (resposta === "Somewhat difficult") return 1;
    if (resposta === "Very difficult") return 2;
    if (resposta === "Extremely difficult") return 3;
    return 0;
  }
  if (resposta === "Not at all") return 0;
  if (resposta === "Several days") return 1;
  if (resposta === "More than half the days") return 2;
  if (resposta === "Nearly every day") return 3;
  return 0;
}

function calcularPHQ6Score(phq) {
  const perguntas = [
    'sleep_issues',
    'tiredness',
    'appetite',
    'concentration',
    'self_harm_thoughts',
    'life_difficulty',
  ];
  return perguntas.reduce((total, campo) => {
    const valor = respostaParaNumero(phq[campo], campo);
    return total + valor;
  }, 0);
}

const LineChart = ({ data }) => {
  const labels = data.map(entry =>
    new Date(entry.date).toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit' })
  );
  const scores = data.map(entry => entry.score);

  const chartData = {
    labels,
    datasets: [{
      label: 'PHQ-6',
      data: scores,
      borderColor: '#1976d2',
      backgroundColor: 'rgba(25, 118, 210, 0.08)',
      pointBackgroundColor: '#1976d2',
      pointRadius: 3,
      tension: 0.3,
      fill: true,
    }]
  };

  const options = {
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#6b7a8c', font: { size: 12 } } },
      y: {
        beginAtZero: true,
        suggestedMax: 18, // pontuação máxima do PHQ-6
        ticks: { stepSize: 3, color: '#6b7a8c', font: { size: 12 } },
        grid: { color: '#eef2f6' },
      },
    },
    maintainAspectRatio: false,
  };

  return (
    <div style={{ width: '100%', height: 220 }}>
      <Line data={chartData} options={options} />
    </div>
  );
};


function getPhqIcon(score) {
  if (score <= 4) return <IconHappy style={{ fontSize: 32 }} />;
  if (score <= 9) return <IconNeutral style={{ fontSize: 32 }} />;
  if (score <= 13) return <IconConcerned style={{ fontSize: 32 }} />;
  return <IconSad style={{ fontSize: 32 }} />;
}


const obterRecomendacoes = (score) => {
  if (score <= 4) {
    return {
      text: "Os seus dados indicam equilíbrio. Continue a investir no seu bem-estar e a cuidar de si!",
      color: '#27ae60' // Verde
    };
  } else if (score <= 9) {
    return {
      text: "Pode estar a experienciar alguns sintomas de depressão leve. Experimente técnicas de relaxamento ou converse com alguém.",
      color: '#f1c40f' // Amarelo
    };
  } else if (score <= 13) {
    return {
      text: "Os seus sintomas de depressão são preocupantes. Considere procurar apoio profissional.",
      color: '#e67e22' // Laranja
    };
  } else {
    return {
      text: "Os seus dados indicam a necessidade de uma avaliação especializada. Por favor, considere procurar ajuda médica com brevidade.",
      color: '#c0392b' // Vermelho
    };
  }
};


// Gráfico em anel (donut)
const PieChart = ({ data, colors }) => {
  const chartData = {
    labels: data.map(item => item[0]),
    datasets: [{
      data: data.map(item => item[1]),
      backgroundColor: colors,
      borderWidth: 0,
    }]
  };

  const options = {
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 12,
          boxWidth: 8,
          usePointStyle: true,
          pointStyle: 'circle',
          color: '#34495e',
          font: { size: 12 },
        }
      }
    },
    cutout: '65%',
    maintainAspectRatio: false,
  };

  return (
    <div style={{ width: '100%', height: 230 }}>
      <Pie data={chartData} options={options} />
    </div>
  );
};


const SymptomsBarChart = ({ data }) => {
  if (!data || data.length === 0) {
    return <p style={{ textAlign: "center", color: "#6b7a8c" }}>Nenhum sintoma associado registado</p>;
  }

  // Mostra só os 5 sintomas mais frequentes
  const top = data.slice(0, 5);

  const chartData = {
    labels: top.map(item => item[0].charAt(0).toUpperCase() + item[0].slice(1)),
    datasets: [
      {
        label: "Registos",
        data: top.map(item => item[1]),
        backgroundColor: "#90caf9",
        borderRadius: 6,
        barThickness: 18,
      },
    ],
  };

  const options = {
    indexAxis: "y", // barras horizontais
    plugins: { legend: { display: false } },
    scales: {
      x: {
        beginAtZero: true,
        ticks: { stepSize: 1, color: "#6b7a8c", font: { size: 12 } },
        grid: { color: "#eef2f6" },
      },
      y: {
        ticks: { color: "#34495e", font: { size: 13 } },
        grid: { display: false },
      },
    },
    maintainAspectRatio: false,
  };

  return (
    <div style={{ width: "100%", height: 260 }}>
      <Bar data={chartData} options={options} />
    </div>
  );
};

export default function History() {
  const [painHistory, setPainHistory] = useState([]);
  const [medicationHistory, setMedicationHistory] = useState([]);
  const [bodySites, setBodySites] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const identifier = localStorage.getItem("n_utente");
  const nome = localStorage.getItem("patient_name");

  const [lastZone, setLastZone] = useState(null);
  const [painDates, setPainDates] = useState([]);
  const [isPainModalOpen, setIsPainModalOpen] = useState(false);
  const [isMedicationModalOpen, setIsMedicationModalOpen] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [additionalData, setAdditionalData] = useState({
    phq9: [],
    phq6Scores: [],
  });
  const [topResolvingFactors, setTopResolvingFactors] = useState([]);
  const [topPrecipitatingFactors, setTopPrecipitatingFactors] = useState([]);

  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false); // New state for notification modal
  const [notificationHour, setNotificationHour] = useState(8); // Default to 8 AM
    
  const [associatedSymptoms, setAssociatedSymptoms] = useState([]); // novo state para sintomas associados
  const [symptomFrequencyData, setSymptomFrequencyData] = useState([]);


  const bodyZoneMap = {
    "cabeça": "head",
    "cérebro": "head",
    "olho esquerdo": "left-eye",
    "olho direito": "right-eye",
    "ouvido esquerdo": "left-ear",
    "ouvido direito": "right-ear",
    "nariz": "nose",
    "boca": "mouth",
    "pescoço": "neck",
    "ombro esquerdo": "left-shoulder",
    "ombro direito": "right-shoulder",
    "braço esquerdo": "left-arm",
    "braço direito": "right-arm",
    "cotovelo esquerdo": "left-elbow",
    "cotovelo direito": "right-elbow",
    "mão esquerda": "left-hand",
    "mão direita": "right-hand",
    "peito": "chest",
    "pulmão esquerdo": "left-lung",
    "pulmão direito": "right-lung",
    "coração": "heart",
    "abdómen": "abdomen",
    "estômago": "stomach",
    "fígado": "liver",
    "baço": "spleen",
    "pâncreas": "pancreas",
    "rim esquerdo": "left-kidney",
    "rim direito": "right-kidney",
    "intestino": "intestine",
    "bexiga": "bladder",
    "coluna": "spine",
    "costas": "back",
    "lombar": "lower-back",
    "tronco": "torso",
    "perna esquerda": "left-leg",
    "perna direita": "right-leg",
    "joelho esquerdo": "left-knee",
    "joelho direito": "right-knee",
    "pé esquerdo": "left-foot",
    "pé direito": "right-foot",
  };

  const top5Resolving = topResolvingFactors
  .sort((a, b) => b[1] - a[1])
  .slice(0, 5);

  const top5Precipitating = topPrecipitatingFactors
  .sort((a, b) => b[1] - a[1])
  .slice(0, 5);

  const COLORS_RELIEF = [
  '#A8DADC', // cor base azul-esverdeada
  '#74C2C3', // tom mais escuro
  '#CDEBEC', // tom mais claro
  '#6BB0AF', // tom médio com mais verde
  '#D4F1F0'  // azul muito claro pastel
];

  const COLORS_PRECIPITATING = [  
  '#DDCC77', // cor base dourado suave
  '#C4B85F', // tom um pouco mais escuro
  '#EEE4AA', // tom mais claro
  '#BDAF4C', // dourado com mais contraste
  '#F5F1C3'  // amarelo pastel muito suave
];



  const fetchData = async () => {
    try {
      // Obter histórico de dor
      const painRes = await fetch(`${API_URL}/api/pain-history/${identifier}`);
      if (painRes.ok) {
        const painData = await painRes.json();
        setPainHistory(painData);
        setPainDates(
          painData
            .map((item) =>
              item.created_at ? new Date(item.created_at).toISOString().slice(0, 10) : null
            )
            .filter(Boolean)
        );
      }

      // Obter histórico de medicação
      const medRes = await fetch(`${API_URL}/api/medication-history/${identifier}`);
      if (medRes.ok) setMedicationHistory(await medRes.json());

      // Obter zonas de dor
      const bodySitesRes = await fetch(`${API_URL}/api/pain-body-sites/${identifier}/last`);
      if (bodySitesRes.ok) {
        const bodySitesData = await bodySitesRes.json();
        setBodySites(bodySitesData);
        if (bodySitesData.length > 0) {
          const latestSite = bodySitesData[0];
          setLastZone(
            latestSite ? bodyZoneMap[latestSite.body_site.toLowerCase()] || null : null
          );
        }
      }

      // Obter dados PHQ-9
      const phq9Res = await fetch(`${API_URL}/api/phq9/${identifier}`);
      if (phq9Res.ok) {
        const phq9Data = await phq9Res.json();
        phq9Data.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
        const lastPhqForm = phq9Data[phq9Data.length - 1];
        const phq6Scores = lastPhqForm
          ? [{ id_symptom: lastPhqForm.id_symptom, score: calcularPHQ6Score(lastPhqForm) }]
          : [];
        setAdditionalData((prev) => ({ ...prev, phq9: phq9Data, phq6Scores }));
      }

      // ir buscar sintomas associados

      const symptomsRes = await fetch(`${API_URL}/api/associated-symptoms/${identifier}`);
      let symptomsData = [];
      if (symptomsRes.ok) {
        symptomsData = await symptomsRes.json();
      }
      setAssociatedSymptoms(symptomsData);

      const symptomFrequency = {};
      symptomsData.forEach(item => {
        const nome = (item.name || "").trim().toLowerCase();
        // Ignora vazio, só 1 letra, só ponto, só traço, ou frases que contenham "nenhum" ou "nada"
        if (
          nome.length > 1 &&
          !/^[.-]$/.test(nome) &&
          !/^[a-záéíóúâêîôûãõç]$/i.test(nome) && // ignora só uma letra
          !nome.includes("nenhum") &&
          !nome.includes("nada") &&
          !nome.includes("sem sintomas associados")

        ) {
          symptomFrequency[nome] = (symptomFrequency[nome] || 0) + 1;
        }
      });
      const symptomFrequencyData = Object.entries(symptomFrequency).sort((a, b) => b[1] - a[1]);
      setSymptomFrequencyData(symptomFrequencyData);
      
      // Ir buscar os fatores precipitantes e de alívio em paralelo
      const [precipitatingRes, resolvingRes] = await Promise.all([
        fetch(`${API_URL}/api/precipitating-factors/${identifier}`),
        fetch(`${API_URL}/api/resolving-factors/${identifier}`)
      ]);

      let topPrecipitating = [];
      if (precipitatingRes.ok) {
        const precipitatingData = await precipitatingRes.json();
        const precipitatingCounts = precipitatingData.reduce((acc, factor) => {
          acc[factor.factor] = (acc[factor.factor] || 0) + 1;
          return acc;
        }, {});
        topPrecipitating = Object.entries(precipitatingCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3);
        setTopPrecipitatingFactors(topPrecipitating);
      }

      let topResolving = [];
      if (resolvingRes.ok) {
        const resolvingData = await resolvingRes.json();
        const resolvingCounts = resolvingData.reduce((acc, factor) => {
          acc[factor.factor] = (acc[factor.factor] || 0) + 1;
          return acc;
        }, {});
        topResolving = Object.entries(resolvingCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3);
        setTopResolvingFactors(topResolving);
      }


    
      const phq9ResTodos = await fetch(`${API_URL}/api/phq9/${identifier}`);
      if (phq9Res.ok) {
        const phq9Data = await phq9ResTodos.json();
        phq9Data.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
        const phq6Scores = phq9Data.map(entry => ({
          date: entry.created_at,
          score: calcularPHQ6Score(entry)
        }));
        setAdditionalData((prev) => ({ ...prev, phq9: phq9Data, phq6Scores }));
      }
      
    } catch (err) {
      console.error("Erro na requisição:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (identifier) {
      fetchData();
    } else {
      navigate("/");
    }
  }, [identifier, navigate]);
  

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("pt-PT");
  };

  const handleLogout = () => {
    localStorage.removeItem("n_utente");
    localStorage.removeItem("patient_name");
    navigate("/");
  };

  const openPainModal = () => setIsPainModalOpen(true);
  const closePainModal = () => {setIsPainModalOpen(false);};
  const openMedicationModal = () => setIsMedicationModalOpen(true);
  const closeMedicationModal = () => {setIsMedicationModalOpen(false);};

  const openNotificationModal = () => {setIsNotificationModalOpen(true);};

  const closeNotificationModal = () => {setIsNotificationModalOpen(false);};

  const handlePainSubmit = () => {
    closePainModal();
    fetchData();
  };

  const handleMedicationSubmit = () => {
    closeMedicationModal();
    fetchData();
  };

  const handleNotificationSubmit = async () => {
  try {
    const response = await fetch(`${API_URL}/api/push/preferences`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        n_utente: identifier,
        notification_hour: parseInt(notificationHour),
      }),
    });
    if (!response.ok) throw new Error("Failed to save preferences");
    alert("Preferências de notificação guardadas com sucesso!");
    closeNotificationModal();
  } catch (err) {
    console.error("Error saving notification preferences:", err);
    alert("Erro ao guardar preferências. Tente novamente.");
  }
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p>Carregando dados...</p>
      </div>
    );
  }

  return (
    <React.Fragment>
      <div style={{ display: "flex", minHeight: "100vh", background: "#f4f8fb" }}>
        <Sidebar
          activeTab="history"
          setActiveTab={() => navigate("/dashboard")}
          onLogout={handleLogout}
          openPainModal={openPainModal}
          openMedicationModal={openMedicationModal}
          openNotificationModal={openNotificationModal}
          expanded={sidebarExpanded}
          setExpanded={setSidebarExpanded}
        />
        <div
          style={{
            marginLeft: sidebarExpanded ? 220 : 59,
            flex: 1,
            transition: "margin-left 0.3s",
            padding: "32px",
          }}
        >
          <header
            style={{
              background: "none",
              color: "#222",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              marginBottom: 32,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>

              <div style={{
                margin: "0 0 32px 0",
                paddingLeft: 8,
                paddingTop: 8,
              }}>
                <span style={{
                  fontFamily: "Poppins, sans-serif",
                  fontWeight: 400,
                  fontSize: 22,
                  color: "#222",
                  letterSpacing: 0.2,
                  opacity: 0.92,
                  lineHeight: 1.3,
                  display: "block"
                }}>
                  {nome ? `Olá, ${nome}.` : "Olá."}
                </span>
                <span style={{
                  fontFamily: "Poppins, sans-serif",
                  fontWeight: 300,
                  fontSize: 18,
                  color: "#34495e",
                  letterSpacing: 0.1,
                  opacity: 0.85,
                  marginTop: 4,
                  display: "block"
                }}>
                  Como está a sentir-se hoje?
                </span>
              </div>

            </div>
            <div style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
              marginTop: -17 // Sobe ligeiramente o boneco
            }}>
              {(() => {
                const lastPhq =
                  additionalData.phq6Scores && additionalData.phq6Scores.length > 0
                    ? additionalData.phq6Scores[additionalData.phq6Scores.length - 1].score
                    : null;
                if (lastPhq === null || lastPhq === undefined)
                  return <span style={styles.phqText}>Sem PHQ-6</span>;
                return (
                  <>
                    <div style={{ marginBottom: 2 }}>{getPhqIcon(lastPhq)}</div>
                    <span style={styles.phqText}>Último score PHQ-6: {lastPhq}</span>
                  </>
                );
              })()}
            </div>

          </header>



          <div style={styles.content}>
            {/* Registos de dor: quando (calendário) e onde (última zona) */}
            <div style={styles.painOverviewCard}>
              <h3 style={styles.cardTitle}>Registos de dor</h3>
              <div style={styles.painOverview}>
                <div style={styles.calendarArea}>
                  <Calendar
                    tileClassName={({ date, view }) => {
                      if (view === "month") {
                        const year = date.getFullYear();
                        const month = String(date.getMonth() + 1).padStart(2, "0");
                        const day = String(date.getDate()).padStart(2, "0");
                        const dateStr = `${year}-${month}-${day}`;
                        return painDates.includes(dateStr) ? "pain-day" : null;
                      }
                    }}
                    locale="pt-PT"
                    calendarType="iso8601"
                    formatShortWeekday={(_, date) => {
                      const dias = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
                      return dias[date.getDay()];
                    }}
                    className="full-width-calendar"
                  />
                </div>
                <div style={styles.bodyArea}>
                  <span style={styles.bodyAreaLabel}>Última zona de dor</span>
                  <BodyZoneSVG lastZone={lastZone} width={140} />
                </div>
              </div>
            </div>

            <div style={styles.tablesRow}>
              <div style={styles.card}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 16,
                  }}
                >
                  <h3 style={styles.cardTitle}>Registo de Dores</h3>
                  <button
                    onClick={() => navigate("/pain-history")}
                    style={styles.viewAllButton}
                    className="view-all-button"
                  >
                    Ver Todos
                  </button>
                </div>
                <div style={styles.tableContainer}>
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.headerTitle}>Data</th>
                        <th style={styles.headerTitle}>Sintoma</th>
                        <th style={styles.headerTitle}>Descrição</th>
                      </tr>
                    </thead>
                    <tbody>
                      {painHistory.length > 0 ? (
                        [...new Map(painHistory.map((item) => [item.id, item])).values()]
                          .slice(0, 3)
                          .map((item, index) => (
                            <tr
                              key={item.id}
                              style={index % 2 === 0 ? styles.tableRowEven : styles.tableRowOdd}
                            >
                              <td style={styles.tableCell}>{formatDate(item.created_at)}</td>
                              <td style={styles.tableCell}>{item.name || "N/A"}</td>
                              <td style={styles.tableCell}>{item.description || "N/A"}</td>
                            </tr>
                          ))
                      ) : (
                        <tr>
                          <td colSpan="3" style={styles.tableCell}>
                            Nenhum registo de dor encontrado
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div style={styles.card}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 16,
                  }}
                >
                  <h3 style={styles.cardTitle}>Registo de Medicamentos</h3>
                  <button
                    onClick={() => navigate("/medication-history")}
                    style={styles.viewAllButton}
                    className="view-all-button"
                  >
                    Ver Todos
                  </button>
                </div>
                <div style={styles.tableContainer}>
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.headerTitle}>Data</th>
                        <th style={styles.headerTitle}>Medicamento</th>
                        <th style={styles.headerTitle}>Dose</th>
                        <th style={styles.headerTitle}>Duração</th>
                      </tr>
                    </thead>
                    <tbody>
                      {medicationHistory.length > 0 ? (
                        medicationHistory.slice(0, 3).map((item, index) => (
                          <tr
                            key={index}
                            style={index % 2 === 0 ? styles.tableRowEven : styles.tableRowOdd}
                          >
                            <td style={styles.tableCell}>{formatDate(item.created_at)}</td>
                            <td style={styles.tableCell}>{item.nome_medicamento || "N/A"}</td>
                            <td style={styles.tableCell}>{item.dose || "N/A"}</td>
                            <td style={styles.tableCell}>
                              {item.duracao_administracao || "N/A"}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" style={styles.tableCell}>
                            Nenhum registo de medicação encontrado
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Fatores de alívio e fatores que agravam */}
            <div style={styles.insightsRow}>
              <div style={styles.card}>
                <h3 style={styles.cardTitle}>Fatores de alívio</h3>
                {top5Resolving.length > 0 ? (
                  <PieChart data={top5Resolving} colors={COLORS_RELIEF} />
                ) : (
                  <p style={styles.emptyText}>Nenhum fator de alívio registado</p>
                )}
              </div>

              <div style={styles.card}>
                <h3 style={styles.cardTitle}>Fatores que agravam</h3>
                {top5Precipitating.length > 0 ? (
                  <PieChart data={top5Precipitating} colors={COLORS_PRECIPITATING} />
                ) : (
                  <p style={styles.emptyText}>Nenhum fator agravante registado</p>
                )}
              </div>
            </div>

            {/* Bem-estar emocional e sintomas associados */}
            <div style={styles.bottomRow}>
              <div style={styles.card}>
                <h3 style={styles.cardTitle}>Evolução do PHQ-6</h3>
                {additionalData.phq6Scores.length > 0 ? (
                  (() => {
                    const ultimo = additionalData.phq6Scores[additionalData.phq6Scores.length - 1].score;
                    const recomendacao = obterRecomendacoes(ultimo);
                    return (
                      <>
                        <LineChart data={additionalData.phq6Scores} />
                        <div style={{ ...styles.recommendationBox, borderLeftColor: recomendacao.color }}>
                          <p style={styles.recommendationText}>
                            <strong>Score atual: </strong>
                            <span style={{ fontWeight: 700, color: recomendacao.color }}>{ultimo}</span>
                          </p>
                          <p style={styles.recommendationText}>{recomendacao.text}</p>
                        </div>
                      </>
                    );
                  })()
                ) : (
                  <p style={styles.emptyText}>Nenhuma pontuação PHQ-6 registada</p>
                )}
              </div>

              <div style={styles.card}>
                <h3 style={styles.cardTitle}>Sintomas associados mais frequentes</h3>
                <SymptomsBarChart data={symptomFrequencyData} />
              </div>
            </div>
          </div>

          <Modal 
            isOpen={isPainModalOpen} 
            onClose={closePainModal} 
            title="Registar Dor">
            <PainForm onSubmit={handlePainSubmit} onCancel={closePainModal} />
          </Modal>
          <Modal
            isOpen={isMedicationModalOpen}
            onClose={closeMedicationModal}
            title="Registar Medicação"
          >
            <MedicationForm onSubmit={handleMedicationSubmit} onCancel={closeMedicationModal} />
          </Modal>
          <Modal
            isOpen={isNotificationModalOpen}
            onClose={closeNotificationModal}
            title="Configurar Horário de Notificações"
            customStyle={{ height: "40%", width: "30%"}}
          >
            <div style={{ padding: "10px" }}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleNotificationSubmit();
                }}
              >
                <label style={{ display: "block", marginBottom: "15px" }}>
                  <span style={{ ...styles.cardLabel, display: "block", marginBottom: "5px" }}>
                    Hora do Lembrete (0-23):
                  </span>
                  <select
                    value={notificationHour}
                    onChange={(e) => setNotificationHour(e.target.value)}
                    style={{
                      padding: "8px",
                      fontSize: "16px",
                      borderRadius: "4px",
                      border: "1px solid #ccc",
                      width: "100%",
                    }}
                  >
                    {[...Array(24)].map((_, i) => (
                      <option key={i} value={i}>{i}:00</option>
                    ))}
                  </select>
                </label>
                <div style={{ display: "flex", gap: "10px" }}>
                  <button
                    type="submit"
                    style={{
                      ...styles.actionButton,
                      padding: "10px",
                      fontSize: "14px",
                      flex: 1,
                    }}
                  >
                    Guardar
                  </button>
                  <button
                    type="button"
                    onClick={closeNotificationModal}
                    style={{
                      ...styles.actionButton,
                      backgroundColor: "#e74c3c",
                      padding: "10px",
                      fontSize: "14px",
                      flex: 1,
                    }}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </Modal>
        </div>
      </div>
    </React.Fragment>
  );
}

const styles = {
  loadingContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100vh",
    backgroundColor: "#f4f8fb",
    borderRadius: 4,
  },
  spinner: {
    border: "4px solid rgba(0, 0, 0, 0.1)",
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    borderLeftColor: "#1976d2",
    animation: "spin 1s linear infinite",
    marginBottom: "16px",
  },
  content: {
    padding: "0 32px 32px",
    maxWidth: 1200,
    margin: "0 auto",
  },
  painOverviewCard: {
    background: "#fff",
    borderRadius: 12,
    padding: 24,
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
    border: "1px solid #e0e6ed",
    marginBottom: 32,
  },
  painOverview: {
    display: "flex",
    alignItems: "stretch",
    gap: 32,
    flexWrap: "wrap",
  },
  calendarArea: {
    flex: "1 1 380px",
    display: "flex",
    justifyContent: "center",
  },
  bodyArea: {
    flex: "0 0 220px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    background: "#f8fafc",
    border: "1px solid #eef2f6",
    borderRadius: 12,
    padding: "24px 16px",
  },
  bodyAreaLabel: {
    fontSize: 13,
    fontWeight: 600,
    color: "#6b7a8c",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  tablesRow: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
    gap: 32,
    marginBottom: 32,
  },
  bottomRow: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))",
    gap: 32,
  },
  insightsRow: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: 32,
    marginBottom: 32,
  },
  card: {
    background: "#fff",
    borderRadius: 12,
    padding: 24,
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
    border: "1px solid #e0e6ed",
  },
  headerTitle: {
    padding: "12px 16px",
    textAlign: "center",
    background: "#f8fafc",
    color: "#34495e",
    fontWeight: 600,
    border: "none",
    fontSize: 14,
  },
  tableContainer: {
    overflowX: "auto",
    borderRadius: 8,
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: 14,
  },
  tableCell: {
    padding: "12px 16px",
    textAlign: "center",
    border: "1px solid #e0e6ed",
    color: "#34495e",
  },
  tableRowEven: {
    background: "#fff",
  },
  tableRowOdd: {
    background: "#f3f6f9",
  },
  viewAllButton: {
    background: "#1976d2",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "8px 16px",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 500,
    transition: "none",
  },
  phqText: {
    marginLeft: 8,
    fontWeight: 500,
    color: "#34495e",
    fontSize: 14,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 600,
    color: "#2d3748",
    margin: 0,
    marginBottom: 16,
    alignSelf: "flex-start",
  },
  recommendationText: {
    fontSize: 14,
    color: "#34495e",
    lineHeight: 1.5,
    margin: "4px 0",
  },
  actionButton: {
    backgroundColor: "#1976d2",
    border: "none",
    color: "white",
    padding: "12px 20px",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "500",
    width: "100%",
    transition: "background-color 0.2s ease",
  },
  emptyText: {
    textAlign: "center",
    color: "#6b7a8c",
    fontSize: 14,
  },
  recommendationBox: {
    marginTop: 16,
    padding: "12px 16px",
    background: "#f8fafc",
    borderLeft: "4px solid #1976d2",
    borderRadius: 8,
  },
};

// Add spinner animation and hover styles
const styleSheet = document.styleSheets[0];
styleSheet.insertRule(
  `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px);}
    to { opacity: 1; transform: translateY(0);}
  }
`,
  styleSheet.cssRules.length
);