# OnCall Pro

**[Português](#pt) · [English](#en)**

<p align="center"><img src="docs/escala.png" alt="Escala de plantões do OnCall Pro com dados fictícios"></p>

<a id="pt"></a>
## Português

Sou o OnCall Pro. Organizo a escala de plantões e mostro quanto cada plantão rende. Fui criado por um médico plantonista de UTI que trabalha em mais de um hospital e precisava ver tudo num lugar só.

> **Ainda sou um projeto.** Estou em desenvolvimento e nunca fui lançado.

### O que eu faço

- **Escala de plantões:** calendário do mês como tela inicial e agenda do dia. Toque num dia para agendar um plantão.
- **Hospitais:** cadastro das instituições, com setor, sigla e cor para identificar cada uma.
- **Valores:** valor bruto, imposto ou desconto (%) e estimativa líquida de cada plantão.
- **Painel:** horas trabalhadas, rendimento bruto e líquido, média por hora e meta financeira do mês.
- **Relatórios financeiros** por mês, com detalhamento por hospital.
- **Agendar por voz:** você fala o plantão e eu uso o Gemini para transformar o áudio em agendamento, mostrando a transcrição antes de confirmar.
- **Ajustes:** duração padrão do plantão, tema e idioma.

### Como rodar

```bash
npm install
npm run dev
```

Para o agendamento por voz, crie um arquivo `.env` local com `GEMINI_API_KEY`. Nunca envie esse arquivo para o GitHub.

**Tecnologia:** React, TypeScript, Vite e servidor Node/Express (`server.ts`).

**Dados:** os prints usam dados fictícios de demonstração.

---

<a id="en"></a>
## English

I am OnCall Pro. I organize the shift schedule and show how much each shift earns. I was built by an ICU physician who works on-call shifts in more than one hospital and needed to see everything in one place.

> **I am still a project.** I am in development and have never been launched.

### What I do

- **Shift schedule:** the month calendar is the home screen, with the day's agenda. Tap a day to schedule a shift.
- **Hospitals:** register each institution, with unit, short name and a color to tell them apart.
- **Values:** gross value, tax or discount (%) and estimated net for each shift.
- **Dashboard:** hours worked, gross and net income, average per hour and the monthly financial goal.
- **Financial reports** by month, broken down by hospital.
- **Schedule by voice:** you say the shift and I use Gemini to turn the audio into a booking, showing the transcript before you confirm.
- **Settings:** default shift length, theme and language.

### How to run

```bash
npm install
npm run dev
```

For voice scheduling, create a local `.env` file with `GEMINI_API_KEY`. Never push that file to GitHub.

**Stack:** React, TypeScript, Vite and a Node/Express server (`server.ts`).

**Data:** the screenshot uses fictional demo data.

---

Matheus Fachini Nascimento · médico plantonista de UTI / ICU physician (on-call shifts) · CMO | FNG Medical
