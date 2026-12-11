/* =====================================================================
   REGISTRO DE GRÁFICOS — el único archivo que hay que tocar para
   reemplazar los marcadores "Gráfico pendiente" por los gráficos reales.

   Cada capítulo tiene una entrada. Mientras quede vacía, la página
   muestra el marcador (y una vista previa provisoria si existe).
   Al completarla, el gráfico aparece solo. Opciones por herramienta:

   Datawrapper  { herramienta: "datawrapper", id: "AbC12" }
                → el código de 5 caracteres de la URL del gráfico
                  (https://datawrapper.dwcdn.net/AbC12/1/).

   Flourish     { herramienta: "flourish", id: "31070025" }
                → el número de la URL (…/visualisation/31070025/).

   Tableau      { herramienta: "tableau", url: "https://public.tableau.com/views/LIBRO/HOJA" }
                → la URL del diálogo "Share" de Tableau Public, sin parámetros.

   RAWGraphs    { herramienta: "rawgraphs", svg: "assets/graficos/02_bump.svg" }
                → exportá el SVG desde RAWGraphs y guardalo en assets/graficos/.
                  La página lo inserta dentro del HTML (así toma la fuente y los colores).
                  Ojo: abriendo index.html con doble clic (file://) el navegador no deja
                  insertarlo y se muestra como imagen; en GitHub Pages o con un servidor
                  local (`python3 -m http.server`) se inserta bien.

   Cualquier herramienta también acepta el código de inserción pegado tal cual:
                { herramienta: "datawrapper", html: `<iframe …></iframe>` }

   Opcional en todas: alto: 520  → alto fijo en píxeles (útil para Tableau).
   Tamaño fijo:  tamaño: [960, 547]  → para dashboards de Tableau con tamaño fijo (o cualquier
                 embed que no se adapte): se dibuja a ese tamaño y se escala entero para
                 entrar en la caja, sin recortarse. El tamaño real es el de la imagen
                 https://public.tableau.com/static/images/<xx>/<LIBRO>/<HOJA>/1.png
   ===================================================================== */

window.GRAFICOS = {
  // Acto I · Cuánto y dónde
  "cap-1-1": { herramienta: "tableau", html: "<div class='tableauPlaceholder' id='viz1796746051934' style='position: relative'><noscript><a href='#'><img alt='¿Cada vez escucho más o menos música? ' src='https:&#47;&#47;public.tableau.com&#47;static&#47;images&#47;1_&#47;1_1_bullet&#47;bullet&#47;1_rss.png' style='border: none' /></a></noscript><object class='tableauViz'  style='display:none;'><param name='host_url' value='https%3A%2F%2Fpublic.tableau.com%2F' /> <param name='embed_code_version' value='3' /> <param name='site_root' value='' /><param name='name' value='1_1_bullet&#47;bullet' /><param name='tabs' value='no' /><param name='toolbar' value='yes' /><param name='static_image' value='https:&#47;&#47;public.tableau.com&#47;static&#47;images&#47;1_&#47;1_1_bullet&#47;bullet&#47;1.png' /> <param name='animate_transition' value='yes' /><param name='display_static_image' value='yes' /><param name='display_spinner' value='yes' /><param name='display_overlay' value='yes' /><param name='display_count' value='yes' /><param name='language' value='en-GB' /><param name='filter' value='publish=yes' /></object></div>                <script type='text/javascript'>                    var divElement = document.getElementById('viz1796746051934');                    var vizElement = divElement.getElementsByTagName('object')[0];                    vizElement.style.width='100%';vizElement.style.height=(divElement.offsetWidth*0.75)+'px';                    var scriptElement = document.createElement('script');                    scriptElement.src = 'https://public.tableau.com/javascripts/api/viz_v1.js';                    vizElement.parentNode.insertBefore(scriptElement, vizElement);                </script>" },         // Bullet chart · 09_bullet_horas_por_año_a_la_fecha.csv
  "cap-1-2": { herramienta: "datawrapper", id: "L4Sy6" },          // Diferencia · 01_diferencia_celular_vs_computadora.csv

  // Acto II · Las eras
  "cap-2-1": { herramienta: "rawgraphs",   svg: "assets/graficos/BUMP.svg" },         // Bump chart · 02_bump_puesto_artistas_por_año.csv
  "cap-2-2": { herramienta: "rawgraphs",   svg: "" },         // Streamgraph · 03_streamgraph_top10_por_trimestre.csv
  "cap-2-3": { herramienta: "flourish",    id: "31176811" },  // Treemap · 05_treemap_descubrimiento_artista_album.csv
  "cap-2-4": { herramienta: "flourish",    id: "31176969" },  // Bar chart race (opcional) · 04_bar_race_horas_acumuladas.csv

  // Acto III · El cambio
  "cap-3-1": { herramienta: "flourish",   id: "31178632" },         // Beeswarm · 06_beeswarm_artistas_por_descubrimiento.csv
  "cap-3-2": { herramienta: "flourish",    id: "31178470" },  // Slope graph · 07_slope_habitos_2020_vs_2025.csv
  "cap-3-3": { herramienta: "tableau", tamaño: [960, 547],   html: "<div class='tableauPlaceholder' id='viz1796759767503' style='position: relative'><noscript><a href='#'><img alt='sankeys ' src='https:&#47;&#47;public.tableau.com&#47;static&#47;images&#47;sa&#47;sankeys&#47;sankeys&#47;1_rss.png' style='border: none' /></a></noscript><object class='tableauViz'  style='display:none;'><param name='host_url' value='https%3A%2F%2Fpublic.tableau.com%2F' /> <param name='embed_code_version' value='3' /> <param name='site_root' value='' /><param name='name' value='sankeys&#47;sankeys' /><param name='tabs' value='no' /><param name='toolbar' value='yes' /><param name='static_image' value='https:&#47;&#47;public.tableau.com&#47;static&#47;images&#47;sa&#47;sankeys&#47;sankeys&#47;1.png' /> <param name='animate_transition' value='yes' /><param name='display_static_image' value='yes' /><param name='display_spinner' value='yes' /><param name='display_overlay' value='yes' /><param name='display_count' value='yes' /><param name='language' value='en-US' /><param name='filter' value='publish=yes' /></object></div>                <script type='text/javascript'>                    var divElement = document.getElementById('viz1796759767503');                    var vizElement = divElement.getElementsByTagName('object')[0];                    if ( divElement.offsetWidth > 800 ) { vizElement.style.minWidth='420px';vizElement.style.maxWidth='1000px';vizElement.style.width='100%';vizElement.style.height='547px';} else if ( divElement.offsetWidth > 500 ) { vizElement.style.minWidth='420px';vizElement.style.maxWidth='1000px';vizElement.style.width='100%';vizElement.style.height='547px';} else { vizElement.style.width='100%';vizElement.style.height='727px';}                     var scriptElement = document.createElement('script');                    scriptElement.src = 'https://public.tableau.com/javascripts/api/viz_v1.js';                    vizElement.parentNode.insertBefore(scriptElement, vizElement);                </script>" },         // Sankey · 08_sankey_inicio_aleatorio_fin.csv
  "cap-3-4": { herramienta: "flourish", id: "31187653" },          // Small multiples · 10b_small_multiples_hora_por_año_ancho.csv
};

/* Capítulos que no se muestran (por ejemplo, si no llegás a hacer el bar race).
   Ejemplo: window.OCULTAR = ["cap-2-4"]; */
window.OCULTAR = [];
