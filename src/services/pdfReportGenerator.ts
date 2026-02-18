import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Alert } from "react-native";

// Interfaz para saber qué datos necesitamos de cada parada
interface StopData {
  title: string;
  description: string;
  image?: string; // (7.4 Opcional) URL de la imagen de la parada
  visited: boolean;
}

export const createTourReport = async (
  tourName: string,       // (7.1) Nombre del Tour
  userName: string,
  stops: StopData[]       // (7.2) Lista de paradas
) => {
  try {
    // 1. Filtrar solo las paradas visitadas (Opcional: si quieres mostrar todas, quita el filter)
    const visitedStops = stops.filter(s => s.visited);
    
    // Logo de tu app (usa una URL pública para evitar problemas en el PDF)
    const appLogo = "https://graficatessen.es/wp-content/uploads/2017/08/giralda.jpg"; // Ejemplo: Icono de Sevilla

    // 2. Construir el HTML
    const html = `
      <html>
        <head>
          <style>
            body { font-family: 'Helvetica', sans-serif; padding: 40px; color: #333; }
            .header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid #d32f2f; padding-bottom: 20px; }
            .logo { width: 80px; height: 80px; margin-bottom: 10px; }
            h1 { color: #d32f2f; margin: 0; font-size: 28px; }
            p.subtitle { color: #666; font-size: 14px; margin-top: 5px; }
            
            .stop-item { 
              display: flex; 
              margin-bottom: 20px; 
              border: 1px solid #eee; 
              padding: 15px; 
              border-radius: 8px; 
              background-color: #fcfcfc;
            }
            .stop-img { 
              width: 80px; 
              height: 80px; 
              object-fit: cover; 
              border-radius: 6px; 
              margin-right: 15px; 
            }
            .stop-content { flex: 1; }
            h3 { margin: 0 0 5px 0; color: #2c3e50; }
            p.desc { font-size: 12px; color: #555; margin: 0; line-height: 1.4; }
            
            .footer { margin-top: 50px; text-align: center; font-size: 10px; color: #aaa; border-top: 1px solid #eee; padding-top: 10px; }
          </style>
        </head>
        <body>
          
          <div class="header">
            <img src="${appLogo}" class="logo" />
            <h1>${tourName}</h1>
            <p class="subtitle">Informe de viaje de <strong>${userName}</strong></p>
            <p class="subtitle">Fecha: ${new Date().toLocaleDateString("es-ES")}</p>
          </div>

          <h2>📍 Paradas Visitadas (${visitedStops.length})</h2>

          ${visitedStops.map(stop => `
            <div class="stop-item">
              ${stop.image ? `<img src="${stop.image}" class="stop-img" />` : ''}
              
              <div class="stop-content">
                <h3>${stop.title}</h3>
                <p class="desc">${stop.description || "Sin descripción disponible."}</p>
              </div>
            </div>
          `).join('')}

          ${visitedStops.length === 0 ? '<p>Aún no has visitado ninguna parada en este tour.</p>' : ''}

          <div class="footer">
            Generado automáticamente por Sevilla Tour Guide App 💃
          </div>
        </body>
      </html>
    `;

    // 3. Generar PDF (7.3)
    const { uri } = await Print.printToFileAsync({ html });
    console.log("PDF generado en:", uri);

    // 4. Compartir (7.3)
    const isSharingAvailable = await Sharing.isAvailableAsync();
    if (isSharingAvailable) {
      await Sharing.shareAsync(uri);
    } else {
      Alert.alert("Error", "Compartir no está disponible en este dispositivo");
    }

  } catch (error) {
    console.error("Error generando PDF:", error);
    Alert.alert("Error", "No se pudo crear el reporte");
  }
};