<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>MediTurno — Sistema de Gestión de Citas Médicas</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@600;700;800&display=swap"
      rel="stylesheet"
    />
    <script>
      (function() {
        try {
          const theme = localStorage.getItem('mediturno_theme');
          if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
        } catch (e) {}
      })();
    </script>
    <script type="module" crossorigin src="/assets/index-H01uyVaG.js"></script>
    <link rel="stylesheet" crossorigin href="/assets/index-ClZ2X9mD.css">
  </head>
  <body class="bg-[#F7F9FA] text-[#243746] dark:bg-[#0B1620] dark:text-[#F1F5F8] antialiased selection:bg-[#1687A8]/20 selection:text-[#123B50] dark:selection:bg-[#2296B8]/25 dark:selection:text-[#F1F5F8] transition-colors duration-200">
    <div id="root"></div>
  </body>
</html>
