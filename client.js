/**
 * Token usage panel.
 *
 * One global sidebar entry, one central page, and the bundle settings page in
 * the Plugins panel. The page reads a single same-origin JSON route served by
 * this bundle's Host half; it never sees the provider credential and never
 * computes usage from the transcript.
 *
 * The rendering uses the host theme tokens only, so light and dark follow the
 * shell. Native atoms come from the shared primitives module table; the
 * searchable single select and the settings shortcut follow the plugin UI
 * standards.
 *
 * @module @kara/dsh-token-usage/client
 */
window.__ModuleLoader__.load({
  id: '@kara/dsh-token-usage',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const {
      Button,
      Tooltip,
      Tag,
      SegmentedTabs,
      SegmentedControl,
      Switch,
      Input,
      Menu,
      IconSettingsOutlineRegular,
    } = require('@deepseek-ai/dsh-client-ui-primitives/client');

    const NS = 'token-usage';
    const PACKAGE_NAME = '@kara/dsh-token-usage';
    const PANEL_ID = 'token-usage';
    const ROUTE = '/token-usage/summary';
    const SETTINGS_FORM_ID = 'token-usage-settings';

    const en = {
      panel: 'Usage',
      title: 'Usage and spend',
      subtitle: 'Tokens measured by the harness, provider quota when the provider exposes it.',
      refresh: 'Refresh',
      updated: 'updated {value} ago',
      indexing: 'indexing {done} of {total} sessions',
      plan: 'Plan',
      cycle: 'cycle {start} to {end}',
      fiveHour: '5-hour window',
      weekly: 'Week',
      monthly: 'Cycle',
      of: 'of',
      resetsIn: 'resets in {value}',
      resetsSoon: 'waiting for the next request',
      noCap: 'no cap configured',
      provider: 'Provider',
      providerPlaceholder: 'Select a provider',
      searchProviders: 'Search providers',
      noMatches: 'No matching options',
      clearSearch: 'Clear search',
      estimate: 'estimate',
      stale: 'provider (stale)',
      local: 'local only',
      today: 'Today',
      last7: 'Last 7 days',
      all: 'All time',
      requests: 'requests',
      tokens: 'tokens',
      input: 'Input',
      output: 'Output',
      cache: 'Cache read',
      cost: 'Cost',
      calls: 'Calls',
      share: 'Share',
      model: 'Model',
      period: 'Period',
      daySeries: 'Last 30 days',
      daySeriesHint: 'Local estimate per day. The meters above are the provider numbers.',
      noUsage: 'No usage recorded yet. Use a model and come back.',
      noLocalUsage: 'No calls through DSH recorded yet. The meters above come from the provider.',
      noModels: 'No usage in this period.',
      errorTitle: 'Could not read usage',
      errorRetry: 'Try again',
      unreachable: 'The Host did not answer.',
      reconciliation: 'Today: provider {provider}, local estimate {local}',
      unpriced: 'Without a price',
      footerProvider:
        'Quota and spend come from the provider account API used by its own CLI. The per-model breakdown is a local estimate from exact token counts.',
      footerQuota:
        'The percentage quota comes from the provider. Dollar values and the per-model breakdown are local estimates from exact token counts.',
      footerLocal:
        'The provider reading is off or unavailable. Everything below is a local estimate from exact token counts.',
      footerAlpha:
        'The provider quota route is internal to its CLI and may change without notice.',
      privacy: 'Aggregated numbers only. No prompt, title, or file path leaves the Host.',
      statusOk: 'provider data',
      statusStale: 'stale provider data',
      statusError: 'local estimate',
      statusDisabled: 'local only',
      scanning: 'Reading session logs',
      errors: '{value} sessions could not be read',
      credits: 'Credits left',
      purchased: 'Bought',
      purchasedCredits: 'purchased',
      free: 'free',
      unknownModel: 'unpriced model',
      daySelected: 'Selected day',
      dayClear: 'Show period',
      dayShare: '{value} of the series',
      dayPosition: 'day {index} of {total}',
      dayModels: '{value} of {total} models',
      callsCount: '{value} calls',
      dayMostExpensive: 'Most expensive model',
      dayNoModels: 'No usage on this day.',
      dayAria: '{date}, {value}',
      dayBarTitle: '{date}: {cost} · {tokens} tokens',
      dayTableHint: 'Models used only on this day',
      noteRemoteError: 'The official reading is unavailable: the quota shown is the last known value or the local estimate.',
      noteRemoteStale: 'The official reading failed; quota numbers may be out of date.',
      noteRemoteDisabled: 'The official reading is off in the configuration; only the local measurement is available.',
      noteUnpriced: 'No price in the profile: {models}. Tokens count, cost does not.',
      noteScanError: 'The log scan failed; the per-model breakdown may be incomplete.',
      noteScanErrors: '{value} sessions could not be read.',
      notePurchasedFromSummary: 'Purchased credit paid part of this cycle. The provider has no purchase list, so this is the spend, not the top-ups.',
      notePurchasedFromBalance: 'Only the purchased balance is available; the provider did not say how much of it the cycle used.',
      purchasedHint: 'Credit bought on demand, separate from the plan pool.',
      purchasedTitle: 'Bought credit',
      purchasedLeft: 'left',
      purchasedRemaining: 'Balance',
      purchasedSpent: 'Used in the cycle',
      purchasedNone: 'Not used in this cycle',
      purchasedShare: '{value} of the cycle spend',
      moatSaved: 'estimated saving vs list price',
      moatApplied: 'applied',
      moatEstimate: 'estimate',
      moatEstimateHint: 'Local estimate: the same calls at both published rates. The provider has no route for what the membership saved.',
      moatAppliedHint: 'The provider plan spend matches the member price, so the membership is being billed at the member rate.',
      moatCalls: '{value} calls',
      moatNoCalls: 'no member model in this cycle',
      moatListPrice: 'At the list price',
      moatMemberPrice: 'At the member price',
      moatSubscription: 'Subscription {value} per month',
      used: 'used',
      remaining: '{value} remaining',
      limitReached: 'limit reached',
      cycles: 'Cycles',
      cyclesHint: 'Kept by this plugin. The provider has no statement route.',
      cycleClosed: 'closed',
      balance: 'Bought left',
      durationDaysHours: '{days}d {hours}h',
      durationHoursMinutes: '{hours}h {minutes}m',
      durationMinutes: '{minutes}m',
      openSettings: 'Open settings',
      settingsUnavailable: 'Settings are unavailable in this page.',
      settingsTitle: 'Token usage settings',
      settingsIntro: 'Changes here apply without restarting the plugin.',
      settingsCategories: 'Settings categories',
      settingsTabGeneral: 'General',
      settingsTabRemote: 'Provider API',
      settingsLoading: 'Loading settings…',
      settingsUnavailablePage: 'Settings are unavailable because the settings service is not loaded.',
      settingsReadOnly: 'This configuration is read-only in this deployment.',
      settingsSave: 'Save',
      settingsSaving: 'Saving…',
      settingsDiscard: 'Discard',
      settingsSaved: 'Settings saved.',
      settingsSaveFailed: 'The Host did not accept these values. Check the fields and try again.',
      settingsInvalidNumber: 'Enter a number within the allowed range.',
      settingsInvalidTimeZone: 'Enter a valid IANA time zone, such as America/Sao_Paulo.',
      settingsNote: 'The data directory and the accounts override are set in cordis.patch.yml at mount; accounts are discovered automatically when that list is empty.',
      fieldTimeZone: 'Time zone',
      hintTimeZone: 'Time zone used for day, week and month buckets. Provider windows are absolute and do not depend on it.',
      fieldRefreshSeconds: 'Refresh interval (seconds)',
      hintRefreshSeconds: 'How often the panel reloads the summary, between 10 and 3600 seconds.',
      fieldRemoteEnabled: 'Official provider readings',
      hintRemoteEnabled: 'Reads quota and cycle totals from the provider API. Off keeps only the local measurement.',
      fieldRemoteCredential: 'Credential reference',
      hintRemoteCredential: 'Credential used by every account. Empty uses each discovered route apiKeyEnv.',
      fieldRemoteBaseURL: 'Provider API host',
      hintRemoteBaseURL: 'Provider API host. Empty uses the origin of the route discovered in the DSH provider.',
      fieldTimeoutMs: 'Request timeout (milliseconds)',
      hintTimeoutMs: 'Deadline of each remote reading, between 1000 and 30000.',
      fieldCacheSeconds: 'Cache lifetime (seconds)',
      hintCacheSeconds: 'Cache lifetime of the remote reading, between 10 and 600 seconds.',
      fieldCreditsHistory: 'Keep cycle history',
      hintCreditsHistory: 'Keeps one entry per provider cycle in credits.json, because the provider API has no cycle history.',
      fieldCyclesKept: 'Cycles kept',
      hintCyclesKept: 'Cycles kept per account in the credit history, between 1 and 120.',
    };

    const pt = {
      panel: 'Consumo',
      title: 'Uso e consumo',
      subtitle: 'Tokens medidos pelo harness, cota do provedor quando ele expõe isso.',
      refresh: 'Atualizar',
      updated: 'atualizado há {value}',
      indexing: 'indexando {done} de {total} sessões',
      plan: 'Plano',
      cycle: 'ciclo {start} a {end}',
      fiveHour: 'Janela de 5 h',
      weekly: 'Semana',
      monthly: 'Ciclo',
      of: 'de',
      resetsIn: 'reinicia em {value}',
      resetsSoon: 'aguardando o próximo pedido',
      noCap: 'sem teto configurado',
      provider: 'Provedor',
      providerPlaceholder: 'Escolha um provedor',
      searchProviders: 'Buscar provedores',
      noMatches: 'Nenhuma opção encontrada',
      clearSearch: 'Limpar busca',
      estimate: 'estimativa',
      stale: 'provedor (desatualizado)',
      local: 'só local',
      today: 'Hoje',
      last7: 'Últimos 7 dias',
      all: 'Tudo',
      requests: 'chamadas',
      tokens: 'tokens',
      input: 'Entrada',
      output: 'Saída',
      cache: 'Cache lido',
      cost: 'Custo',
      calls: 'Chamadas',
      share: 'Fatia',
      model: 'Modelo',
      period: 'Período',
      daySeries: 'Últimos 30 dias',
      daySeriesHint: 'Estimativa local por dia. Os medidores acima são os números do provedor.',
      noUsage: 'Nenhum uso registrado ainda. Use um modelo e volte.',
      noLocalUsage: 'Nenhuma chamada pelo DSH registrada ainda. Os medidores acima vêm do provedor.',
      noModels: 'Sem uso neste período.',
      errorTitle: 'Não foi possível ler o consumo',
      errorRetry: 'Tentar de novo',
      unreachable: 'O Host não respondeu.',
      reconciliation: 'Hoje: provedor {provider}, estimativa local {local}',
      unpriced: 'Sem preço',
      footerProvider:
        'Cota e gasto vêm da API da conta que o próprio CLI do provedor usa. A quebra por modelo é estimativa local a partir dos tokens exatos.',
      footerQuota:
        'A cota em porcentagem vem do provedor. Os valores em dólares e a quebra por modelo são estimativas locais a partir dos tokens exatos.',
      footerLocal:
        'A leitura oficial está desligada ou indisponível. Tudo abaixo é estimativa local a partir dos tokens exatos.',
      footerAlpha:
        'A rota de cota do provedor é interna ao CLI dele e pode mudar sem aviso.',
      privacy: 'Só números agregados. Nenhum prompt, título ou caminho de arquivo sai do Host.',
      statusOk: 'dados do provedor',
      statusStale: 'dados do provedor desatualizados',
      statusError: 'estimativa local',
      statusDisabled: 'só local',
      scanning: 'Lendo os logs de sessão',
      errors: '{value} sessões não puderam ser lidas',
      credits: 'Crédito restante',
      purchased: 'Comprados',
      purchasedCredits: 'comprado',
      free: 'grátis',
      unknownModel: 'modelo sem preço',
      daySelected: 'Dia selecionado',
      dayClear: 'Ver o período',
      dayShare: '{value} da série',
      dayPosition: 'dia {index} de {total}',
      dayModels: '{value} de {total} modelos',
      callsCount: '{value} chamadas',
      dayMostExpensive: 'Modelo mais caro',
      dayNoModels: 'Sem uso neste dia.',
      dayAria: '{date}, {value}',
      dayBarTitle: '{date}: {cost} · {tokens} tokens',
      dayTableHint: 'Modelos usados só neste dia',
      noteRemoteError: 'A leitura oficial está indisponível: a cota exibida é a última conhecida ou a estimativa local.',
      noteRemoteStale: 'A leitura oficial falhou; os números de cota podem estar desatualizados.',
      noteRemoteDisabled: 'A leitura oficial está desligada na configuração; só a medição local está disponível.',
      noteUnpriced: 'Sem preço no perfil: {models}. Os tokens contam, o custo não.',
      noteScanError: 'A varredura dos logs falhou; a quebra por modelo pode estar incompleta.',
      noteScanErrors: '{value} sessões não puderam ser lidas.',
      notePurchasedFromSummary: 'Crédito comprado pagou parte deste ciclo. O provedor não tem lista de compras, então isto é o gasto, não as recargas.',
      notePurchasedFromBalance: 'Só o saldo comprado está disponível; o provedor não disse quanto o ciclo usou dele.',
      purchasedHint: 'Crédito comprado sob demanda, fora do bolo do plano.',
      purchasedTitle: 'Crédito comprado',
      purchasedLeft: 'restante',
      purchasedRemaining: 'Saldo',
      purchasedSpent: 'Usado no ciclo',
      purchasedNone: 'Sem uso neste ciclo',
      purchasedShare: '{value} do custo do ciclo',
      moatSaved: 'economia estimada vs. lista',
      moatApplied: 'aplicado',
      moatEstimate: 'estimativa',
      moatEstimateHint: 'Estimativa local: as mesmas chamadas nas duas tarifas publicadas. O provedor não tem rota para o que o membership economizou.',
      moatAppliedHint: 'O gasto do plano bate com a tarifa de membro, então a cobrança está sendo feita nela.',
      moatCalls: '{value} chamadas',
      moatNoCalls: 'nenhum modelo do membership neste ciclo',
      moatListPrice: 'Na tarifa de lista',
      moatMemberPrice: 'Na tarifa de membro',
      moatSubscription: 'Assinatura {value} por mês',
      used: 'usado',
      remaining: '{value} restante',
      limitReached: 'limite atingido',
      cycles: 'Ciclos',
      cyclesHint: 'Guardado por este plugin. O provedor não tem rota de extrato.',
      cycleClosed: 'fechado',
      balance: 'Comprados restantes',
      durationDaysHours: '{days}d {hours}h',
      durationHoursMinutes: '{hours}h {minutes}m',
      durationMinutes: '{minutes}m',
      openSettings: 'Abrir configurações',
      settingsUnavailable: 'As configurações não estão disponíveis nesta página.',
      settingsTitle: 'Configurações do consumo',
      settingsIntro: 'As alterações aqui valem sem reiniciar o plugin.',
      settingsCategories: 'Categorias de configuração',
      settingsTabGeneral: 'Geral',
      settingsTabRemote: 'API do provedor',
      settingsLoading: 'Carregando configurações…',
      settingsUnavailablePage: 'As configurações não estão disponíveis porque o serviço de configurações não foi carregado.',
      settingsReadOnly: 'Esta configuração é somente leitura nesta instalação.',
      settingsSave: 'Salvar',
      settingsSaving: 'Salvando…',
      settingsDiscard: 'Descartar',
      settingsSaved: 'Configurações salvas.',
      settingsSaveFailed: 'O Host não aceitou estes valores. Confira os campos e tente de novo.',
      settingsInvalidNumber: 'Informe um número dentro da faixa permitida.',
      settingsInvalidTimeZone: 'Informe um fuso horário IANA válido, como America/Sao_Paulo.',
      settingsNote: 'O diretório de dados e a lista de contas são lidos de cordis.patch.yml ao iniciar; quando a lista de contas está vazia, as contas são descobertas automaticamente.',
      fieldTimeZone: 'Fuso horário',
      hintTimeZone: 'Fuso usado para os blocos de dia, semana e mês. As janelas do provedor são absolutas e não dependem dele.',
      fieldRefreshSeconds: 'Intervalo de atualização (segundos)',
      hintRefreshSeconds: 'Com que frequência o painel recarrega o resumo, entre 10 e 3600 segundos.',
      fieldRemoteEnabled: 'Leituras oficiais do provedor',
      hintRemoteEnabled: 'Lê cota e totais do ciclo na API do provedor. Desligado, fica só a medição local.',
      fieldRemoteCredential: 'Referência da credencial',
      hintRemoteCredential: 'Credencial usada por todas as contas. Vazio usa o apiKeyEnv de cada rota descoberta.',
      fieldRemoteBaseURL: 'Host da API do provedor',
      hintRemoteBaseURL: 'Host da API do provedor. Vazio usa a origem da rota descoberta no provedor do DSH.',
      fieldTimeoutMs: 'Tempo limite da requisição (milissegundos)',
      hintTimeoutMs: 'Prazo de cada leitura remota, entre 1000 e 30000.',
      fieldCacheSeconds: 'Validade do cache (segundos)',
      hintCacheSeconds: 'Tempo de cache da leitura remota, entre 10 e 600 segundos.',
      fieldCreditsHistory: 'Guardar histórico de ciclos',
      hintCreditsHistory: 'Guarda uma entrada por ciclo do provedor em credits.json, porque a API do provedor não tem histórico de ciclos.',
      fieldCyclesKept: 'Ciclos guardados',
      hintCyclesKept: 'Ciclos guardados por conta no histórico de crédito, entre 1 e 120.',
    };

    const es = {
      panel: 'Consumo',
      title: 'Uso y gasto',
      subtitle: 'Tokens medidos por el harness y cuota del proveedor cuando la expone.',
      refresh: 'Actualizar',
      updated: 'actualizado hace {value}',
      indexing: 'indexando {done} de {total} sesiones',
      plan: 'Plan',
      cycle: 'ciclo {start} a {end}',
      fiveHour: 'Ventana de 5 h',
      weekly: 'Semana',
      monthly: 'Ciclo',
      of: 'de',
      resetsIn: 'se reinicia en {value}',
      resetsSoon: 'esperando la próxima solicitud',
      noCap: 'sin límite configurado',
      provider: 'Proveedor',
      providerPlaceholder: 'Elige un proveedor',
      searchProviders: 'Buscar proveedores',
      noMatches: 'No hay opciones que coincidan',
      clearSearch: 'Limpiar búsqueda',
      estimate: 'estimación',
      stale: 'proveedor (desactualizado)',
      local: 'solo local',
      today: 'Hoy',
      last7: 'Últimos 7 días',
      all: 'Todo',
      requests: 'solicitudes',
      tokens: 'tokens',
      input: 'Entrada',
      output: 'Salida',
      cache: 'Caché leída',
      cost: 'Coste',
      calls: 'Llamadas',
      share: 'Cuota',
      model: 'Modelo',
      period: 'Periodo',
      daySeries: 'Últimos 30 días',
      daySeriesHint: 'Estimación local por día. Los medidores de arriba son los números del proveedor.',
      noUsage: 'No hay uso registrado aún. Usa un modelo y vuelve.',
      noLocalUsage: 'Aún no hay llamadas registradas por DSH. Los medidores de arriba vienen del proveedor.',
      noModels: 'Sin uso en este periodo.',
      errorTitle: 'No se pudo leer el consumo',
      errorRetry: 'Intentar de nuevo',
      unreachable: 'El Host no respondió.',
      reconciliation: 'Hoy: proveedor {provider}, estimación local {local}',
      unpriced: 'Sin precio',
      footerProvider:
        'La cuota y el gasto vienen de la API de cuenta que usa su propio CLI. El desglose por modelo es una estimación local a partir de los tokens exactos.',
      footerQuota:
        'La cuota en porcentaje viene del proveedor. Los valores en dólares y el desglose por modelo son estimaciones locales a partir de los tokens exactos.',
      footerLocal:
        'La lectura oficial está desactivada o no disponible. Todo lo de abajo es una estimación local a partir de los tokens exactos.',
      footerAlpha:
        'La ruta de cuota del proveedor es interna a su CLI y puede cambiar sin aviso.',
      privacy: 'Solo números agregados. Ningún prompt, título o ruta de archivo sale del Host.',
      statusOk: 'datos del proveedor',
      statusStale: 'datos del proveedor desactualizados',
      statusError: 'estimación local',
      statusDisabled: 'solo local',
      scanning: 'Leyendo los registros de sesión',
      errors: 'no se pudieron leer {value} sesiones',
      credits: 'Crédito restante',
      purchased: 'Comprados',
      purchasedCredits: 'comprado',
      free: 'gratis',
      unknownModel: 'modelo sin precio',
      daySelected: 'Día seleccionado',
      dayClear: 'Ver el periodo',
      dayShare: '{value} de la serie',
      dayPosition: 'día {index} de {total}',
      dayModels: '{value} de {total} modelos',
      callsCount: '{value} llamadas',
      dayMostExpensive: 'Modelo más costoso',
      dayNoModels: 'Sin uso en este día.',
      dayAria: '{date}, {value}',
      dayBarTitle: '{date}: {cost} · {tokens} tokens',
      dayTableHint: 'Modelos usados solo en este día',
      noteRemoteError: 'La lectura oficial no está disponible: la cuota mostrada es el último valor conocido o la estimación local.',
      noteRemoteStale: 'La lectura oficial falló; los números de cuota pueden estar desactualizados.',
      noteRemoteDisabled: 'La lectura oficial está desactivada en la configuración; solo está disponible la medición local.',
      noteUnpriced: 'Sin precio en el perfil: {models}. Los tokens cuentan, el coste no.',
      noteScanError: 'El escaneo de registros falló; el desglose por modelo puede estar incompleto.',
      noteScanErrors: 'No se pudieron leer {value} sesiones.',
      notePurchasedFromSummary: 'El crédito comprado pagó parte de este ciclo. El proveedor no tiene lista de compras, así que esto es el gasto, no las recargas.',
      notePurchasedFromBalance: 'Solo está disponible el saldo comprado; el proveedor no dijo cuánto usó el ciclo de él.',
      purchasedHint: 'Crédito comprado bajo demanda, aparte del fondo del plan.',
      purchasedTitle: 'Crédito comprado',
      purchasedLeft: 'restante',
      purchasedRemaining: 'Saldo',
      purchasedSpent: 'Usado en el ciclo',
      purchasedNone: 'Sin uso en este ciclo',
      purchasedShare: '{value} del gasto del ciclo',
      moatSaved: 'ahorro estimado frente a la lista',
      moatApplied: 'aplicado',
      moatEstimate: 'estimación',
      moatEstimateHint: 'Estimación local: las mismas llamadas con las dos tarifas publicadas. El proveedor no tiene ruta para lo que ahorró la membresía.',
      moatAppliedHint: 'El gasto del plan coincide con la tarifa de miembro, así que se cobra a esa tarifa.',
      moatCalls: '{value} llamadas',
      moatNoCalls: 'ningún modelo de membresía en este ciclo',
      moatListPrice: 'Con la tarifa de lista',
      moatMemberPrice: 'Con la tarifa de miembro',
      moatSubscription: 'Suscripción de {value} al mes',
      used: 'usado',
      remaining: '{value} restante',
      limitReached: 'límite alcanzado',
      cycles: 'Ciclos',
      cyclesHint: 'Guardado por este plugin. El proveedor no tiene ruta de extracto.',
      cycleClosed: 'cerrado',
      balance: 'Comprados restantes',
      durationDaysHours: '{days}d {hours}h',
      durationHoursMinutes: '{hours}h {minutes}m',
      durationMinutes: '{minutes}m',
      openSettings: 'Abrir configuración',
      settingsUnavailable: 'La configuración no está disponible en esta página.',
      settingsTitle: 'Configuración de consumo',
      settingsIntro: 'Los cambios aquí se aplican sin reiniciar el plugin.',
      settingsCategories: 'Categorías de configuración',
      settingsTabGeneral: 'General',
      settingsTabRemote: 'API del proveedor',
      settingsLoading: 'Cargando configuración…',
      settingsUnavailablePage: 'La configuración no está disponible porque el servicio de configuración no se cargó.',
      settingsReadOnly: 'Esta configuración es de solo lectura en esta instalación.',
      settingsSave: 'Guardar',
      settingsSaving: 'Guardando…',
      settingsDiscard: 'Descartar',
      settingsSaved: 'Configuración guardada.',
      settingsSaveFailed: 'El Host no aceptó estos valores. Revisa los campos e inténtalo de nuevo.',
      settingsInvalidNumber: 'Introduce un número dentro del rango permitido.',
      settingsInvalidTimeZone: 'Introduce una zona horaria IANA válida, como America/Sao_Paulo.',
      settingsNote: 'El directorio de datos y la lista de cuentas se leen de cordis.patch.yml al iniciar; si la lista de cuentas está vacía, las cuentas se descubren automáticamente.',
      fieldTimeZone: 'Zona horaria',
      hintTimeZone: 'Zona horaria usada para los bloques de día, semana y mes. Las ventanas del proveedor son absolutas y no dependen de ella.',
      fieldRefreshSeconds: 'Intervalo de actualización (segundos)',
      hintRefreshSeconds: 'Cada cuánto recarga el panel el resumen, entre 10 y 3600 segundos.',
      fieldRemoteEnabled: 'Lecturas oficiales del proveedor',
      hintRemoteEnabled: 'Lee la cuota y los totales del ciclo en la API del proveedor. Desactivado, queda solo la medición local.',
      fieldRemoteCredential: 'Referencia de credencial',
      hintRemoteCredential: 'Credencial usada por todas las cuentas. Vacío usa el apiKeyEnv de cada ruta descubierta.',
      fieldRemoteBaseURL: 'Host de la API del proveedor',
      hintRemoteBaseURL: 'Host de la API del proveedor. Vacío usa el origen de la ruta descubierta en el proveedor de DSH.',
      fieldTimeoutMs: 'Tiempo límite de solicitud (milisegundos)',
      hintTimeoutMs: 'Plazo de cada lectura remota, entre 1000 y 30000.',
      fieldCacheSeconds: 'Validez de la caché (segundos)',
      hintCacheSeconds: 'Tiempo de caché de la lectura remota, entre 10 y 600 segundos.',
      fieldCreditsHistory: 'Guardar historial de ciclos',
      hintCreditsHistory: 'Guarda una entrada por ciclo del proveedor en credits.json, porque la API del proveedor no tiene historial de ciclos.',
      fieldCyclesKept: 'Ciclos guardados',
      hintCyclesKept: 'Ciclos guardados por cuenta en el historial de crédito, entre 1 y 120.',
    };

    const zh = {
      panel: '用量',
      title: '用量与花费',
      subtitle: '由 harness 统计的 token 用量；当服务商提供配额时显示服务商配额。',
      refresh: '刷新',
      updated: '{value}前更新',
      indexing: '正在建立索引 {done}/{total} 个会话',
      plan: '套餐',
      cycle: '周期 {start} 至 {end}',
      fiveHour: '5 小时窗口',
      weekly: '每周',
      monthly: '周期',
      of: '共',
      resetsIn: '{value}后重置',
      resetsSoon: '等待下一次请求',
      noCap: '未配置上限',
      provider: '服务商',
      providerPlaceholder: '选择服务商',
      searchProviders: '搜索服务商',
      noMatches: '没有匹配的选项',
      clearSearch: '清除搜索',
      estimate: '估算',
      stale: '服务商（已过期）',
      local: '仅本地',
      today: '今天',
      last7: '最近 7 天',
      all: '全部',
      requests: '次请求',
      tokens: 'token',
      input: '输入',
      output: '输出',
      cache: '缓存读取',
      cost: '费用',
      calls: '调用',
      share: '占比',
      model: '模型',
      period: '时段',
      daySeries: '最近 30 天',
      daySeriesHint: '按天的本地估算。上方的计量器是服务商提供的数字。',
      noUsage: '尚未记录用量。使用某个模型后再回来查看。',
      noLocalUsage: '尚未记录通过 DSH 的调用。上方的计量来自服务商。',
      noModels: '此时段没有用量。',
      errorTitle: '无法读取用量',
      errorRetry: '重试',
      unreachable: 'Host 没有响应。',
      reconciliation: '今天：服务商 {provider}，本地估算 {local}',
      unpriced: '无价格',
      footerProvider:
        '配额和花费来自服务商 CLI 使用的账户 API。按模型的明细基于精确 token 数量在本地估算。',
      footerQuota:
        '百分比配额来自服务商。美元金额和按模型明细基于精确 token 数量在本地估算。',
      footerLocal:
        '官方读数已关闭或不可用。以下内容全部基于精确 token 数量的本地估算。',
      footerAlpha:
        '服务商的配额路由是其 CLI 内部接口，可能随时变更。',
      privacy: '仅汇总数字。不会从 Host 传出任何提示词、标题或文件路径。',
      statusOk: '服务商数据',
      statusStale: '服务商数据已过期',
      statusError: '本地估算',
      statusDisabled: '仅本地',
      scanning: '正在读取会话日志',
      errors: '有 {value} 个会话无法读取',
      credits: '剩余额度',
      purchased: '已购',
      purchasedCredits: '已购',
      free: '赠送',
      unknownModel: '无价格模型',
      daySelected: '已选日期',
      dayClear: '显示时段',
      dayShare: '占序列的 {value}',
      dayPosition: '第 {index} 天，共 {total} 天',
      dayModels: '{value}/{total} 个模型',
      callsCount: '{value} 次调用',
      dayMostExpensive: '最贵的模型',
      dayNoModels: '这一天没有用量。',
      dayAria: '{date}，{value}',
      dayBarTitle: '{date}：{cost} · {tokens} 词元',
      dayTableHint: '仅这一天使用的模型',
      noteRemoteError: '官方读数不可用：显示的配额是上次已知值或本地估算。',
      noteRemoteStale: '官方读数失败；配额数字可能已过期。',
      noteRemoteDisabled: '配置中已关闭官方读数；只有本地测量可用。',
      noteUnpriced: '价格档案中没有价格：{models}。token 会统计，费用不会。',
      noteScanError: '日志扫描失败；按模型的明细可能不完整。',
      noteScanErrors: '有 {value} 个会话无法读取。',
      notePurchasedFromSummary: '已购额度支付了本周期的一部分。服务商没有购买记录接口，所以这是花费，不是充值记录。',
      notePurchasedFromBalance: '只有已购余额可用；服务商没有说明本周期用了多少。',
      purchasedHint: '按需购买的额度，与套餐额度分开。',
      purchasedTitle: '已购额度',
      purchasedLeft: '剩余',
      purchasedRemaining: '余额',
      purchasedSpent: '本周期已用',
      purchasedNone: '本周期未使用',
      purchasedShare: '占周期花费的 {value}',
      moatSaved: '相对标价的预计节省',
      moatApplied: '已应用',
      moatEstimate: '估算',
      moatEstimateHint: '本地估算：同样的调用分别按两种公开费率计算。服务商没有提供会员实际节省的接口。',
      moatAppliedHint: '服务商套餐花费与会员价格一致，因此按会员费率计费。',
      moatCalls: '{value} 次调用',
      moatNoCalls: '本周期没有会员模型调用',
      moatListPrice: '按标价',
      moatMemberPrice: '按会员价',
      moatSubscription: '订阅费 {value}/月',
      used: '已用',
      remaining: '剩余 {value}',
      limitReached: '已达上限',
      cycles: '历史周期',
      cyclesHint: '由本插件保存。服务商没有账单记录接口。',
      cycleClosed: '已结束',
      balance: '已购余额',
      durationDaysHours: '{days}天 {hours}小时',
      durationHoursMinutes: '{hours}小时 {minutes}分钟',
      durationMinutes: '{minutes}分钟',
      openSettings: '打开设置',
      settingsUnavailable: '此页面中的设置不可用。',
      settingsTitle: '用量设置',
      settingsIntro: '这里的更改无需重启插件即可生效。',
      settingsCategories: '设置分类',
      settingsTabGeneral: '常规',
      settingsTabRemote: '服务商 API',
      settingsLoading: '正在加载设置…',
      settingsUnavailablePage: '设置不可用，因为设置服务未加载。',
      settingsReadOnly: '此部署中的配置为只读。',
      settingsSave: '保存',
      settingsSaving: '正在保存…',
      settingsDiscard: '放弃',
      settingsSaved: '设置已保存。',
      settingsSaveFailed: 'Host 未接受这些值。请检查字段后重试。',
      settingsInvalidNumber: '请输入允许范围内的数字。',
      settingsInvalidTimeZone: '请输入有效的 IANA 时区，例如 America/Sao_Paulo。',
      settingsNote: '数据目录和 accounts 覆盖项在挂载时从 cordis.patch.yml 读取；accounts 列表为空时会自动发现账户。',
      fieldTimeZone: '时区',
      hintTimeZone: '用于按天、周和月分组的时区。服务商窗口是绝对时间，不依赖该设置。',
      fieldRefreshSeconds: '刷新间隔（秒）',
      hintRefreshSeconds: '面板重新加载摘要的频率，范围 10 到 3600 秒。',
      fieldRemoteEnabled: '读取服务商官方数据',
      hintRemoteEnabled: '从服务商 API 读取配额和周期总额。关闭后只保留本地测量。',
      fieldRemoteCredential: '凭据引用',
      hintRemoteCredential: '所有账户使用的凭据。留空则使用各发现路由的 apiKeyEnv。',
      fieldRemoteBaseURL: '服务商 API 主机',
      hintRemoteBaseURL: '服务商 API 主机。留空则使用 DSH 服务商中发现路由的源。',
      fieldTimeoutMs: '请求超时（毫秒）',
      hintTimeoutMs: '每次远程读取的期限，范围 1000 到 30000。',
      fieldCacheSeconds: '缓存有效期（秒）',
      hintCacheSeconds: '远程读取的缓存时间，范围 10 到 600 秒。',
      fieldCreditsHistory: '保存周期历史',
      hintCreditsHistory: '在 credits.json 中为每个服务商周期保存一条记录，因为服务商 API 没有周期历史。',
      fieldCyclesKept: '保留周期数',
      hintCyclesKept: '每个账户在额度历史中保留的周期数，范围 1 到 120。',
    };

    const styles = {
      page: {
        height: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
        background: 'var(--dsw-alias-bg-base)',
        color: 'var(--dsw-alias-label-primary)',
      },
      header: {
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'flex-start',
        gap: 12,
        padding: '18px clamp(14px, 4vw, 28px) 14px',
        borderBottom: '1px solid var(--dsw-alias-border-l1)',
        flex: 'none',
      },
      heading: { margin: 0, fontSize: 'clamp(18px, 2.4vw, 20px)', lineHeight: 1.28, fontWeight: 600, overflowWrap: 'anywhere' },
      sub: { margin: '4px 0 0', fontSize: 12.5, lineHeight: 1.55, color: 'var(--dsw-alias-label-secondary)', maxWidth: '78ch' },
      headerRight: { marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, flex: '0 1 auto', flexWrap: 'wrap', justifyContent: 'flex-end' },
      body: { flex: 1, minHeight: 0, overflow: 'auto', padding: '16px clamp(14px, 4vw, 28px) 40px' },
      stack: { maxWidth: 1080, margin: '0 auto', display: 'grid', gap: 18 },
      grid3: { display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' },
      grid4: { display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' },
      card: {
        border: '1px solid var(--dsw-alias-border-l1)',
        borderRadius: 10,
        background: 'var(--dsw-alias-bg-layer-1)',
        padding: '14px 16px',
        minWidth: 0,
      },
      cardLabel: { fontSize: 12, lineHeight: 1.4, color: 'var(--dsw-alias-label-secondary)' },
      money: { marginTop: 6, fontSize: 21, lineHeight: 1.25, fontWeight: 600, fontVariantNumeric: 'tabular-nums' },
      moneySmall: { fontSize: 12.5, fontWeight: 400, color: 'var(--dsw-alias-label-secondary)' },
      bar: { marginTop: 10, height: 7, borderRadius: 999, background: 'var(--dsw-alias-bg-layer-2)', overflow: 'hidden' },
      barFill: { height: '100%', borderRadius: 999, background: 'var(--dsw-alias-brand-primary)' },
      meta: {
        marginTop: 8,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        columnGap: 10,
        rowGap: 4,
        fontSize: 11.5,
        color: 'var(--dsw-alias-label-secondary)',
      },
      section: { display: 'grid', gap: 10 },
      sectionHead: { display: 'flex', alignItems: 'baseline', gap: 10 },
      sectionTitle: { margin: 0, fontSize: 14, fontWeight: 600 },
      sectionHint: { fontSize: 11.5, color: 'var(--dsw-alias-label-secondary)' },
      table: { width: '100%', minWidth: 560, borderCollapse: 'collapse', fontSize: 12.5 },
      tableWrap: { overflowX: 'auto', margin: '0 -2px' },
      listCard: {
        border: '1px solid var(--dsw-alias-border-l1)',
        borderRadius: 10,
        background: 'var(--dsw-alias-bg-layer-1)',
        padding: '10px 12px',
        minWidth: 0,
      },
      listHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 },
      listMeta: { marginTop: 4, display: 'flex', flexWrap: 'wrap', gap: '4px 12px', fontSize: 11.5, color: 'var(--dsw-alias-label-secondary)' },
      th: {
        textAlign: 'right',
        fontWeight: 500,
        color: 'var(--dsw-alias-label-secondary)',
        padding: '0 8px 8px',
        borderBottom: '1px solid var(--dsw-alias-border-l1)',
        whiteSpace: 'nowrap',
      },
      thLeft: { textAlign: 'left' },
      td: {
        padding: '9px 8px',
        borderBottom: '1px solid var(--dsw-alias-border-l1)',
        textAlign: 'right',
        fontVariantNumeric: 'tabular-nums',
        whiteSpace: 'nowrap',
      },
      tdLeft: { textAlign: 'left', whiteSpace: 'normal', wordBreak: 'break-word' },
      mono: { fontFamily: 'var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)', fontSize: 12 },
      note: { margin: 0, fontSize: 11.5, lineHeight: 1.6, color: 'var(--dsw-alias-label-secondary)' },
      error: {
        border: '1px solid var(--dsw-alias-state-error-primary)',
        borderRadius: 10,
        padding: '12px 14px',
        color: 'var(--dsw-alias-state-error-primary)',
        background: 'color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent)',
        fontSize: 13,
      },
      empty: {
        border: '1px dashed var(--dsw-alias-border-l2)',
        borderRadius: 10,
        padding: '30px 20px',
        textAlign: 'center',
        color: 'var(--dsw-alias-label-secondary)',
        fontSize: 13,
      },
      chart: { width: '100%', height: 'auto', display: 'block' },
      settingsRoot: { padding: '4px 0 24px', maxWidth: 760, display: 'grid', gap: 12 },
      settingsTitle: { margin: 0, fontSize: 16, lineHeight: 1.3, fontWeight: 600 },
      settingsCard: {
        border: '1px solid var(--dsw-alias-border-l1)',
        borderRadius: 10,
        background: 'var(--dsw-alias-bg-layer-1)',
        padding: '14px 16px',
        display: 'grid',
        gap: 14,
        minWidth: 0,
      },
      field: { display: 'grid', gap: 4 },
      fieldLabel: { fontSize: 12.5, color: 'var(--dsw-alias-label-secondary)' },
      fieldError: { margin: 0, fontSize: 11.5, lineHeight: 1.5, color: 'var(--dsw-alias-state-error-primary)' },
      settingsFooter: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
    };

    /**
     * Read a value that may be a Cordis volatile reference or a plain value.
     *
     * The Host Config schema marks the live fields volatile, so `apply` hands
     * the browser face a synced reference for each top-level field. Tests and
     * older call sites still pass plain values.
     */
    function syncedValue(value, fallback) {
      if (value !== null && typeof value === 'object' && typeof value.get === 'function') {
        const current = value.get();
        return current === undefined ? fallback : current;
      }
      return value === undefined || value === null ? fallback : value;
    }

    /** Current refresh interval, read from the synced reference when present. */
    function refreshIntervalOf(props) {
      const seconds = Number(syncedValue(props.refreshSecondsRef, props.refreshSeconds));
      return Number.isFinite(seconds) && seconds > 0 ? seconds : 60;
    }

    // --- local searchable single select -------------------------------------
    // Adapted from the standards asset assets/searchable-select.js into the
    // lazy-CJS factory. No ES module import and no JSX; every label is passed
    // in from the plugin dictionary by the caller.

    function normalizeOptionText(value) {
      return String(value ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLocaleLowerCase();
    }

    function filterOptions(options, query) {
      const needle = normalizeOptionText(query);
      if (needle === '') return options;
      return options.filter((option) => normalizeOptionText(option.label).includes(needle));
    }

    function createSearchableSelect({ React: R, Menu: MenuAtom }) {
      const create = R.createElement;

      function SearchableSelect({
        label,
        value,
        options,
        onChange,
        placeholder,
        searchLabel,
        emptyMessage,
        clearLabel,
        disabled = false,
        portal = false,
      }) {
        const [open, setOpen] = R.useState(false);
        const [query, setQuery] = R.useState('');
        const selected = options.find((option) => option.value === value);
        const visible = filterOptions(options, query);
        const items = visible.map((option) => ({
          id: String(option.value),
          label: option.label,
          disabled: option.disabled === true,
        }));

        function close() {
          setOpen(false);
          setQuery('');
        }

        const anchor = create(
          'button',
          {
            type: 'button',
            'aria-label': label,
            'aria-haspopup': 'menu',
            'aria-expanded': open,
            disabled,
            onClick: () => {
              if (open) close();
              else {
                setQuery('');
                setOpen(true);
              }
            },
            style: selectTriggerStyle,
          },
          selected === undefined ? placeholder : selected.label,
        );

        return create(
          'div',
          { style: selectFieldStyle, 'data-searchable-select': true },
          create('span', { style: selectLabelStyle }, label),
          create(MenuAtom, {
            open,
            anchor,
            items,
            selectedId: selected === undefined ? undefined : String(selected.value),
            onSelect: (id) => {
              const next = options.find((option) => String(option.value) === id);
              if (next !== undefined) onChange(next.value);
              close();
            },
            onClose: close,
            search: {
              label: searchLabel,
              value: query,
              onChange: setQuery,
              clearLabel,
              emptyMessage,
            },
            maxVisibleRows: 10,
            portal,
            align: 'start',
            side: 'bottom',
          }),
        );
      }

      return SearchableSelect;
    }

    const selectFieldStyle = { display: 'flex', flexDirection: 'column', gap: 4 };
    const selectLabelStyle = { fontSize: 12.5, color: 'var(--dsw-alias-label-secondary)' };
    const selectTriggerStyle = {
      minWidth: 160,
      width: '100%',
      minHeight: 32,
      padding: '6px 10px',
      textAlign: 'left',
      color: 'var(--dsw-alias-label-primary)',
      background: 'var(--dsw-alias-bg-layer-1)',
      border: '1px solid var(--dsw-alias-border-l4)',
      borderRadius: 'var(--dsw-radius-md)',
      cursor: 'pointer',
    };

    const SearchableSelect = createSearchableSelect({ React, Menu });

    // --- settings shortcut --------------------------------------------------
    // Adapted from the standards asset assets/open-plugin-settings.js. Opens
    // the bundle settings page and scrolls its data-plugin-settings root into
    // view; returns false when the navigation service is missing or refuses.

    function openPluginSettings(ctx, packageName, options = {}) {
      try {
        const navigation = ctx && typeof ctx.get === 'function' ? ctx.get('pluginNavigation') : undefined;
        if (navigation === undefined || navigation === null || typeof navigation.openBundle !== 'function') return false;
        const result = navigation.openBundle(packageName);
        if (result === false) return false;
        const documentRef = options.document ?? (typeof document === 'undefined' ? undefined : document);
        const timeoutMs = Number.isFinite(options.timeoutMs) ? options.timeoutMs : 3000;
        scrollToSettings(documentRef, timeoutMs);
        return true;
      } catch {
        return false;
      }
    }

    function scrollToSettings(documentRef, timeoutMs) {
      if (documentRef === undefined || documentRef === null) return;
      const started = Date.now();
      const step = () => {
        const element = documentRef.querySelector('[data-plugin-settings]');
        if (element !== null) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        if (Date.now() - started < timeoutMs) setTimeout(step, 150);
      };
      setTimeout(step, 200);
    }

    function PanelIcon(props) {
      const size = typeof props?.size === 'number' ? props.size : 18;
      const active = props?.active === true;
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          'aria-hidden': true,
          style: { display: 'block', opacity: active ? 1 : 0.75 },
        },
        h('path', {
          d: 'M4 19V11M9.5 19V5M15 19v-6M20.5 19V8',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
        }),
        h('path', {
          d: 'M3 21h18',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinecap: 'round',
          opacity: 0.5,
        }),
      );
    }

    /**
     * Track one media query without a stylesheet.
     *
     * The panel is rendered inside the Harness shadowless page and only inline
     * styles are safe, so the narrow layout is selected in JavaScript instead
     * of by a media query in CSS.
     *
     * @param {string} query
     */
    function useMediaQuery(query) {
      const [matches, setMatches] = React.useState(() => {
        try {
          return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
            ? window.matchMedia(query).matches
            : false;
        } catch {
          return false;
        }
      });
      React.useEffect(() => {
        if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
        const list = window.matchMedia(query);
        const onChange = () => setMatches(list.matches);
        list.addEventListener?.('change', onChange);
        return () => list.removeEventListener?.('change', onChange);
      }, [query]);
      return matches;
    }

    /** The provider the panel was last showing; empty means "first account". */
    const ACCOUNT_KEY = 'token-usage:account';

    /** @returns {string|null} */
    function readSavedAccount() {
      try {
        const value = window.localStorage.getItem(ACCOUNT_KEY);
        return typeof value === 'string' && value.length > 0 ? value : null;
      } catch {
        return null;
      }
    }

    /** @param {string} id */
    function saveAccount(id) {
      try {
        window.localStorage.setItem(ACCOUNT_KEY, id);
      } catch {
        /* a private window can refuse storage; the picker still works this session */
      }
    }

    function Panel(props) {
      const t = typeof props.t === 'function' ? props.t : (key) => key;
      const locale = typeof props.locale === 'string' && props.locale.length > 0 ? props.locale : undefined;
      const refreshSeconds = refreshIntervalOf(props);
      const [data, setData] = React.useState(null);
      const [error, setError] = React.useState(null);
      const [loading, setLoading] = React.useState(true);
      const [period, setPeriod] = React.useState('cycle');
      const [selectedDay, setSelectedDay] = React.useState(null);
      const [settingsNotice, setSettingsNotice] = React.useState(null);
      const [tick, setTick] = React.useState(0);
      const narrow = useMediaQuery('(max-width: 700px)');

      const openSettings = () => {
        const navigated = typeof props.openSettings === 'function' ? props.openSettings() : false;
        if (navigated) setSettingsNotice(null);
        else setSettingsNotice(t('settingsUnavailable'));
      };

      // Which account the page is showing. The saved choice only applies while
      // that account still exists: an adapter removed from the profile must not
      // leave the panel pointing at nothing.
      const accounts = Array.isArray(data?.accounts) ? data.accounts : [];
      const [chosen, setChosen] = React.useState(() => readSavedAccount());
      const account =
        accounts.find((item) => item.id === chosen) ??
        accounts.find((item) => item.id === readSavedAccount()) ??
        accounts.find((item) => item.hasUsage) ??
        accounts[0] ??
        null;

      const chooseAccount = (id) => {
        setChosen(id);
        saveAccount(id);
        // The open day belongs to the account that was on screen.
        setSelectedDay(null);
      };

      const load = React.useCallback(
        async (signal) => {
          try {
            const response = await fetch(ROUTE, {
              method: 'GET',
              credentials: 'same-origin',
              headers: { accept: 'application/json' },
              signal,
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const payload = await response.json();
            setData(payload);
            setError(null);
          } catch (failure) {
            if (failure?.name === 'AbortError') return;
            setError(failure?.message ?? String(failure));
          } finally {
            setLoading(false);
          }
        },
        [],
      );

      React.useEffect(() => {
        const controller = new AbortController();
        let timer = null;
        load(controller.signal);
        const schedule = () => {
          timer = setTimeout(() => {
            load(controller.signal);
            schedule();
          }, refreshIntervalOf(props) * 1000);
        };
        schedule();
        const onVisible = () => {
          if (document.visibilityState === 'visible') load(controller.signal);
        };
        document.addEventListener('visibilitychange', onVisible);
        const clock = setInterval(() => setTick((value) => value + 1), 30_000);
        return () => {
          controller.abort();
          if (timer !== null) clearTimeout(timer);
          clearInterval(clock);
          document.removeEventListener('visibilitychange', onVisible);
        };
        // The refresh interval is read from the synced config reference on
        // every schedule, so a settings change applies without remounting.
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [load]);

      const scanning = data?.scan?.state === 'running';
      React.useEffect(() => {
        if (!scanning) return undefined;
        const controller = new AbortController();
        const timer = setInterval(() => load(controller.signal), 3000);
        return () => {
          controller.abort();
          clearInterval(timer);
        };
      }, [scanning, load]);

      // The remote status of the account on screen, not the global one: with a
      // second provider the header must not claim the first one's state.
      const status = account?.remoteStatus ?? (data === null ? 'error' : 'disabled');

      if (data === null) {
        return h(
          'section',
          { style: styles.page, 'aria-label': t('title'), 'data-token-usage-panel': true },
          h('div', { style: { ...styles.body, display: 'grid', placeItems: 'center' } }, h('p', { style: styles.note }, loading ? t('title') + '…' : t('errorTitle'))),
        );
      }

      const numberLocale = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
      const usd = new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
      const compact = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 });

      const money = (value) => (typeof value === 'number' && Number.isFinite(value) ? usd.format(value) : '—');
      const tokens = (value) => (typeof value === 'number' && Number.isFinite(value) ? compact.format(value) : '—');
      const exactTokens = (value) => (typeof value === 'number' && Number.isFinite(value) ? numberLocale.format(value) : '—');
      const percent = (value) => `${Math.round((value ?? 0) * 100)}%`;

      const ago = data.remote?.fetchedAt ? Date.now() - data.remote.fetchedAt : null;
      const duration = (ms) => {
        if (ms === null || ms === undefined || !Number.isFinite(ms) || ms <= 0) return t('durationMinutes', { minutes: 0 });
        const minutes = Math.floor(ms / 60_000);
        const days = Math.floor(minutes / 1440);
        const hours = Math.floor((minutes % 1440) / 60);
        if (days > 0) return t('durationDaysHours', { days, hours });
        if (hours > 0) return t('durationHoursMinutes', { hours, minutes: minutes % 60 });
        return t('durationMinutes', { minutes });
      };
      const day = (value) => {
        if (typeof value !== 'string' || value.length < 10) return '—';
        const [year, month, date] = value.slice(0, 10).split('-');
        return `${date}/${month}`;
      };
      // The weekday matters when a single day is opened: "sexta, 05/12".
      const fullDay = (value) => {
        const parsed = typeof value === 'string' ? Date.parse(`${value.slice(0, 10)}T12:00:00`) : NaN;
        if (!Number.isFinite(parsed)) return day(value);
        return new Intl.DateTimeFormat(locale, { weekday: 'short', day: '2-digit', month: '2-digit' }).format(parsed);
      };
      const stamp = (value) => {
        const parsed = typeof value === 'number' ? value : typeof value === 'string' ? Date.parse(value) : undefined;
        if (!Number.isFinite(parsed)) return '—';
        return new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }).format(parsed);
      };

      const statusLabel =
        status === 'ok' ? t('statusOk') : status === 'stale' ? t('statusStale') : status === 'disabled' ? t('statusDisabled') : t('statusError');
      const statusTone =
        status === 'ok' ? 'success' : status === 'stale' ? 'warning' : status === 'disabled' ? 'quiet' : 'danger';

      const periodTabs = ['today', 'last7', 'cycle', 'all'];
      const periodLabel = (id) => (id === 'today' ? t('today') : id === 'last7' ? t('last7') : id === 'cycle' ? t('monthly') : t('all'));
      const periods = account?.periods ?? null;
      const days = account?.days ?? [];
      // The day picked in the chart wins over the period tabs; picking one again
      // clears it, and so does the "show period" button.
      const dayEntry = selectedDay === null ? null : days.find((item) => item.date === selectedDay) ?? null;
      const models =
        dayEntry !== null ? (Array.isArray(dayEntry.models) ? dayEntry.models : []) : account?.modelsByPeriod?.[period] ?? [];
      const tableLabel = dayEntry !== null ? fullDay(dayEntry.date) : t('period');
      const seriesTotal = days.reduce((sum, item) => sum + (item.usd ?? 0), 0);
      const maxBar = Math.max(0, ...days.map((item) => item.usd ?? 0));
      const periodsCards = periods
        ? [
            { id: 'today', label: t('today'), value: periods.today },
            { id: 'last7', label: t('last7'), value: periods.last7 },
            { id: 'cycle', label: t('monthly'), value: periods.cycle },
            { id: 'all', label: t('all'), value: periods.all },
          ]
        : [];
      const hasQuota = account !== null && Array.isArray(account.windows) && account.windows.length > 0;
      const hasLocalUsage = account !== null && account.requests > 0;
      const percentQuota =
        account?.quotaUnit === 'percent' || (account?.windows ?? []).some((window) => window?.unit === 'percent');
      const quotaPercent = (value) => `${numberLocale.format(value ?? 0)}%`;

      const titleBlock = h(
        'div',
        {
          style: {
            minWidth: 0,
            overflow: 'hidden',
            ...(narrow ? { width: '100%', flex: 'none' } : { flex: '1 1 auto' }),
          },
        },
        h('h1', { style: styles.heading }, t('title')),
        h(
          'p',
          { style: styles.sub },
          account
            ? [
                // With a provider picker the name is already on the trigger, so
                // the line carries the facts that the trigger cannot.
                account.plan ? `${t('plan')} ${account.plan}` : null,
                status !== 'disabled'
                  ? t('cycle', { start: stamp(account.period?.start), end: stamp(account.period?.end) })
                  : null,
              ]
                .filter(Boolean)
                .join(' · ') || t('subtitle')
            : t('subtitle'),
        ),
      );
      // One provider means no picker: the header stays exactly as it was.
      const accountOptions = accounts.map((item) => ({
        value: item.id,
        label: item.displayName ?? item.id,
      }));
      const rightGroup = h(
        'div',
        {
          style: {
            ...styles.headerRight,
            ...(narrow
              ? { width: '100%', flex: 'none', marginLeft: 0, justifyContent: 'space-between' }
              : { flex: '0 1 auto', marginLeft: 'auto', justifyContent: 'flex-end' }),
          },
        },
        h(Tag, { tone: statusTone }, statusLabel),
        h('span', { style: styles.note }, data.remote?.fetchedAt ? t('updated', { value: duration(ago) }) : t('statusDisabled')),
        accounts.length > 1
          ? h(SearchableSelect, {
              label: t('provider'),
              value: account?.id,
              options: accountOptions,
              onChange: chooseAccount,
              placeholder: t('providerPlaceholder'),
              searchLabel: t('searchProviders'),
              emptyMessage: t('noMatches'),
              clearLabel: t('clearSearch'),
              portal: true,
            })
          : null,
        h(
          Button,
          {
            variant: 'outline',
            size: 'sm',
            'data-refresh': true,
            onClick: () => {
              setLoading(true);
              load();
            },
          },
          t('refresh'),
        ),
        h(
          Tooltip,
          { label: t('openSettings'), side: 'bottom' },
          h(Button, {
            'aria-label': t('openSettings'),
            'data-plugin-settings-shortcut': true,
            variant: 'ghost',
            icon: h(IconSettingsOutlineRegular, { size: 18 }),
            onClick: openSettings,
          }),
        ),
      );

      return h(
        'section',
        { style: styles.page, 'aria-label': t('title'), 'data-token-usage-panel': true },
        h(
          'header',
          {
            style: {
              ...styles.header,
              flexDirection: narrow ? 'column' : 'row',
              alignItems: narrow ? 'stretch' : 'flex-start',
            },
          },
          titleBlock,
          rightGroup,
        ),
        h(
          'div',
          { style: styles.body },
          h(
            'div',
            { style: styles.stack },
            error !== null ? h('div', { style: styles.error }, `${t('errorTitle')}: ${error}`) : null,
            settingsNotice !== null ? h('p', { role: 'status', style: styles.error }, settingsNotice) : null,
            scanning
              ? h('p', { style: styles.note }, `${t('scanning')}: ${t('indexing', { done: data.scan.done, total: data.scan.total })}`)
              : null,
            account === null
              ? h('div', { style: styles.empty }, t('noUsage'))
              : h(
                  React.Fragment,
                  null,
                  hasQuota
                    ? h(
                        'div',
                        { style: styles.grid3 },
                        account.windows.map((window) => {
                          const isPercent = window.unit === 'percent';
                          const used = isPercent ? window.usedPercent : window.usedUsd;
                          const cap = isPercent ? window.capPercent : window.capUsd;
                          const ratio = typeof cap === 'number' && cap > 0 && typeof used === 'number' ? Math.min(1, Math.max(0, used / cap)) : 0;
                          const exhausted = window.exceeded === true || ratio >= 0.9;
                          const color = exhausted
                            ? 'var(--dsw-alias-state-error-primary)'
                            : ratio >= 0.7
                              ? 'var(--dsw-alias-state-warn-primary)'
                              : 'var(--dsw-alias-brand-primary)';
                          const remaining = window.resetsAt ? window.resetsAt - Date.now() : null;
                          const label = window.id === 'fiveHour' ? t('fiveHour') : window.id === 'weekly' ? t('weekly') : t('monthly');
                          return h(
                            'div',
                            { key: window.id, style: styles.card, 'data-quota': window.id, 'data-unit': window.unit ?? 'usd' },
                            h(
                              'div',
                              { style: { display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'baseline' } },
                              h('span', { style: styles.cardLabel }, label),
                              h(Tag, { tone: window.source === 'provider' ? 'info' : 'outline' }, window.source === 'provider' ? t('provider') : t('estimate')),
                            ),
                            h(
                              'div',
                              { style: styles.money },
                              isPercent
                                ? h(
                                    React.Fragment,
                                    null,
                                    quotaPercent(window.usedPercent),
                                    h('span', { style: styles.moneySmall }, ` ${t('used')}`),
                                  )
                                : h(
                                    React.Fragment,
                                    null,
                                    money(window.usedUsd),
                                    window.capUsd > 0
                                      ? h('span', { style: styles.moneySmall }, ` ${t('of')} ${money(window.capUsd)}`)
                                      : h('span', { style: styles.moneySmall }, ` · ${t('noCap')}`),
                                  ),
                            ),
                            h(
                              'div',
                              { style: styles.bar, role: 'progressbar', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(ratio * 100) },
                              h('div', { style: { ...styles.barFill, width: `${Math.round(ratio * 100)}%`, background: color } }),
                            ),
                            h(
                              'div',
                              { style: styles.meta },
                              h(
                                'span',
                                window.exceeded ? { style: { color: 'var(--dsw-alias-state-error-primary)' } } : null,
                                isPercent
                                  ? window.exceeded
                                    ? t('limitReached')
                                    : t('remaining', { value: percent(Math.max(0, 1 - ratio)) })
                                  : cap > 0
                                    ? percent(ratio)
                                    : '—',
                              ),
                              window.id === 'monthly' && account.credits !== null
                                ? h('span', null, `${t('credits')}: ${money(account.credits.monthlyRemaining)}`)
                                : null,
                              window.id === 'monthly' && account.credits !== null && account.credits.purchasedRemaining > 0
                                ? h(
                                    Tooltip,
                                    { label: t('purchasedHint'), side: 'top' },
                                    h('span', null, `${t('purchasedCredits')}: ${money(account.credits.purchasedRemaining)}`),
                                  )
                                : null,
                              h(
                                'span',
                                null,
                                remaining === null || remaining <= 0 ? t('resetsSoon') : t('resetsIn', { value: duration(remaining) }),
                              ),
                            ),
                          );
                        }),
                      )
                    : null,
                  hasLocalUsage
                    ? h(
                        React.Fragment,
                        null,
                        h(
                          'div',
                          { style: styles.grid4 },
                          periodsCards.map((item) =>
                            h(
                              'div',
                              { key: item.id, style: styles.card },
                              h('div', { style: styles.cardLabel }, item.label),
                              h(
                                'div',
                                { style: styles.money },
                                money(item.value.usd),
                                item.value.usdSource === 'estimate'
                                  ? h('span', { style: { display: 'inline-flex', marginLeft: 6 } }, h(Tag, { tone: 'outline' }, t('estimate')))
                                  : null,
                              ),
                              h(
                                'div',
                                { style: styles.meta },
                                h('span', null, `${numberLocale.format(item.value.requests)} ${t('requests')}`),
                                h('span', { title: exactTokens(item.value.tokens.total) }, `${tokens(item.value.tokens.total)} ${t('tokens')}`),
                              ),
                            ),
                          ),
                        ),
                        h(PurchasedCard, { t, account, money, percent }),
                        h(MoatCard, { t, account, money, percent, narrow }),
                        account.reconciliation
                          ? h(
                              'p',
                              { style: styles.note },
                              t('reconciliation', {
                                provider: money(account.reconciliation.providerUsd),
                                local: money(account.reconciliation.localUsd),
                              }),
                            )
                          : null,
                        h(
                          'div',
                          { style: styles.section },
                          h(
                            'div',
                            {
                              style: {
                                ...styles.sectionHead,
                                flexDirection: narrow ? 'column' : 'row',
                                alignItems: narrow ? 'flex-start' : 'baseline',
                                gap: narrow ? 2 : 10,
                              },
                            },
                            h('h2', { style: styles.sectionTitle }, t('daySeries')),
                            h('span', { style: styles.sectionHint }, t('daySeriesHint')),
                          ),
                          h(DayChart, {
                            days,
                            max: maxBar,
                            money,
                            tokens,
                            exactTokens,
                            day,
                            fullDay,
                            narrow,
                            t,
                            selected: selectedDay,
                            onSelect: (date) => setSelectedDay((current) => (current === date ? null : date)),
                          }),
                        ),
                        dayEntry !== null
                          ? h(
                              'div',
                              { style: styles.section },
                              h(DayDetail, {
                                day: dayEntry,
                                seriesTotal,
                                dayCount: days.length,
                                money,
                                tokens,
                                exactTokens,
                                fullDay,
                                t,
                                locale,
                                narrow,
                                onClear: () => setSelectedDay(null),
                                positionOf: (date) => {
                                  const index = days.findIndex((item) => item.date === date);
                                  return index < 0 ? null : index + 1;
                                },
                              }),
                            )
                          : null,
                        h(
                          'div',
                          { style: styles.section },
                          h(
                            'div',
                            {
                              style: {
                                ...styles.sectionHead,
                                flexDirection: narrow ? 'column' : 'row',
                                alignItems: narrow ? 'flex-start' : 'baseline',
                                gap: narrow ? 6 : 10,
                              },
                            },
                            h('h2', { style: styles.sectionTitle }, tableLabel),
                            dayEntry !== null ? h('span', { style: styles.sectionHint }, t('dayTableHint')) : null,
                            h(
                              'div',
                              {
                                style: {
                                  marginLeft: narrow ? 0 : 'auto',
                                  width: narrow ? '100%' : 'auto',
                                },
                              },
                              h(SegmentedControl, {
                                id: 'token-usage-period',
                                value: period,
                                options: periodTabs.map((id) => ({ value: id, label: periodLabel(id) })),
                                onChange: (next) => {
                                  setSelectedDay(null);
                                  setPeriod(next);
                                },
                                label: t('period'),
                                disabled: dayEntry !== null,
                              }),
                            ),
                          ),
                          h(
                            'div',
                            {
                              role: 'tabpanel',
                              id: `token-usage-period-${period}-panel`,
                              'aria-labelledby': `token-usage-period-${period}`,
                              style: { display: 'grid', gap: 10 },
                            },
                            models.length === 0
                              ? h('p', { style: styles.note }, dayEntry !== null ? t('dayNoModels') : t('noModels'))
                              : h(ModelTable, {
                                  models,
                                  total: dayEntry !== null ? dayEntry.usd : periods?.[period]?.localUsd ?? 0,
                                  t,
                                  money,
                                  tokens,
                                  exactTokens,
                                  locale,
                                  narrow,
                                }),
                          ),
                        ),
                        h(CyclesSection, { t, account, money, stamp, day, narrow }),
                      )
                    : h('div', { style: styles.empty }, t(hasQuota ? 'noLocalUsage' : 'noUsage')),
                ),
            h(
              'div',
              { style: { display: 'grid', gap: 6, marginTop: 4 } },
              (data.notes ?? [])
                .filter((note) => typeof note === 'string' || note.scope === 'global')
                .map((note, index) =>
                  h('p', { key: `g${index}`, style: styles.note }, typeof note === 'string' ? note : t(note.code, note.params)),
                ),
              (account?.notes ?? []).map((note, index) =>
                h('p', { key: `a${index}`, style: styles.note }, typeof note === 'string' ? note : t(note.code, note.params)),
              ),
              h(
                'p',
                { style: styles.note },
                status === 'ok' || status === 'stale'
                  ? percentQuota
                    ? t('footerQuota')
                    : t('footerProvider')
                  : t('footerLocal'),
              ),
              percentQuota ? null : h('p', { style: styles.note }, t('footerAlpha')),
              h('p', { style: styles.note }, t('privacy')),
            ),
          ),
        ),
      );
    }

    /**
     * The 30-day bar chart.
     *
     * Every bar is a button because picking one is the whole point: the day
     * that is open stays highlighted and the rest of the page follows it.
     * Keyboard access comes from the native button, and each one announces the
     * day and the amount.
     */
    function DayChart(props) {
      const { days, max, money, tokens, day, fullDay, narrow, t, selected, onSelect } = props;
      if (days.length === 0) return null;
      const todayKey = days[days.length - 1]?.date;
      const height = narrow ? 110 : 140;
      const last = days.length - 1;
      const labels = [...new Set([0, Math.round(last / 3), Math.round((last * 2) / 3), last])];
      const anySelected = typeof selected === 'string' && selected.length > 0;
      return h(
        'div',
        { style: { display: 'grid', gap: 4 } },
        h(
          'div',
          {
            style: {
              display: 'flex',
              alignItems: 'flex-end',
              gap: 3,
              height,
              paddingTop: 4,
              borderBottom: '1px solid var(--dsw-alias-border-l1)',
            },
            role: 'group',
            'aria-label': t('daySeries'),
          },
          days.map((item) => {
            const pct = max > 0 ? Math.max(item.usd > 0 ? 2 : 0, Math.round((item.usd / max) * 100)) : 0;
            const isSelected = item.date === selected;
            const isToday = item.date === todayKey;
            const fill = isSelected
              ? 'var(--dsw-alias-brand-primary)'
              : isToday
                ? 'var(--dsw-alias-brand-primary)'
                : 'color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, transparent)';
            const summary = t('dayAria', { date: fullDay(item.date), value: money(item.usd) });
            const barTitle = t('dayBarTitle', { date: fullDay(item.date), cost: money(item.usd), tokens: tokens(item.tokens.total) });
            return h(
              'button',
              {
                key: item.date,
                type: 'button',
                title: barTitle,
                'aria-label': summary,
                'aria-pressed': isSelected,
                'data-day': item.date,
                style: {
                  flex: '1 1 0',
                  minWidth: 0,
                  height: '100%',
                  display: 'flex',
                  alignItems: 'flex-end',
                  padding: 0,
                  border: 'none',
                  borderRadius: 3,
                  // A selected bar sits on the layer token, so the pick is
                  // visible even when the bar itself is almost empty.
                  background: isSelected ? 'var(--dsw-alias-bg-layer-2)' : 'transparent',
                  // Only the picked or hovered bar reacts; the chart stays calm.
                  opacity: !anySelected || isSelected ? 1 : 0.55,
                  cursor: 'pointer',
                  transition: 'opacity 120ms ease, background 120ms ease',
                  outlineOffset: 2,
                },
                onClick: () => onSelect?.(item.date),
                onMouseEnter: (event) => {
                  event.currentTarget.style.background = 'var(--dsw-alias-bg-layer-2)';
                },
                onMouseLeave: (event) => {
                  event.currentTarget.style.background = isSelected ? 'var(--dsw-alias-bg-layer-2)' : 'transparent';
                },
              },
              h('span', {
                style: {
                  display: 'block',
                  width: '100%',
                  height: `${pct}%`,
                  minHeight: item.usd > 0 ? 2 : 0,
                  borderRadius: '2px 2px 0 0',
                  background: fill,
                  boxShadow: isSelected ? '0 0 0 1.5px var(--dsw-alias-brand-primary)' : 'none',
                },
              }),
            );
          }),
        ),
        h(
          'div',
          {
            style: {
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 10,
              lineHeight: 1.3,
              color: 'var(--dsw-alias-label-secondary)',
            },
          },
          labels.map((index) => h('span', { key: index }, day(days[index].date))),
        ),
      );
    }

    /**
     * The open day, in its own card below the chart.
     *
     * It restates the day's totals and names the most expensive model, so the
     * answer is readable without scrolling back up to the chart.
     */
    function DayDetail(props) {
      const { day: entry, seriesTotal, dayCount, money, tokens, exactTokens, fullDay, t, locale, narrow, onClear, positionOf } = props;
      const likeCard = { ...styles.card, display: 'grid', gap: 10 };
      const share = seriesTotal > 0 ? entry.usd / seriesTotal : 0;
      const models = Array.isArray(entry.models) ? entry.models : [];
      const withUsage = models.filter((model) => model.requests > 0).length;
      const top = models.length > 0 ? models[0] : null;
      // Which of the 30 days this one is, counted from the oldest bar.
      const position = typeof positionOf === 'function' ? positionOf(entry.date) : null;

      return h(
        'div',
        { style: likeCard },
        h(
          'div',
          { style: { display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' } },
          h('div', { style: styles.cardLabel }, t('daySelected')),
          h('div', { style: { fontSize: 14, fontWeight: 600 } }, fullDay(entry.date)),
          h(
            Button,
            {
              variant: 'ghost',
              size: 'sm',
              onClick: onClear,
              ...(narrow ? {} : { style: { marginLeft: 'auto' } }),
            },
            t('dayClear'),
          ),
        ),
        h(
          'div',
          { style: { ...styles.grid4, gap: 10 } },
          h(
            'div',
            null,
            h('div', { style: styles.cardLabel }, t('cost')),
            h('div', { style: { ...styles.money, marginTop: 2 } }, money(entry.usd)),
            h(
              'div',
              { style: styles.meta },
              h('span', null, seriesTotal > 0 ? t('dayShare', { value: percentOf(share) }) : '—'),
              position === null ? null : h('span', null, t('dayPosition', { index: position, total: dayCount })),
            ),
          ),
          h(
            'div',
            null,
            h('div', { style: styles.cardLabel }, t('requests')),
            h('div', { style: { ...styles.money, marginTop: 2 } }, new Intl.NumberFormat(locale).format(entry.requests)),
            h(
              'div',
              { style: styles.meta },
              h('span', null, models.length === 0 ? t('dayNoModels') : t('dayModels', { value: withUsage, total: models.length })),
            ),
          ),
          h(
            'div',
            null,
            h('div', { style: styles.cardLabel }, t('tokens')),
            h('div', { style: { ...styles.money, marginTop: 2 }, title: exactTokens(entry.tokens.total) }, tokens(entry.tokens.total)),
            h(
              'div',
              { style: styles.meta },
              h('span', { title: exactTokens(entry.tokens.input) }, `${t('input')} ${tokens(entry.tokens.input)}`),
              h('span', { title: exactTokens(entry.tokens.output) }, `${t('output')} ${tokens(entry.tokens.output)}`),
            ),
          ),
          h(
            'div',
            null,
            h('div', { style: styles.cardLabel }, t('dayMostExpensive')),
            h(
              'div',
              { style: { ...styles.money, marginTop: 2, fontSize: 14, overflowWrap: 'anywhere', fontFamily: 'var(--dsw-font-mono, ui-monospace, Menlo, monospace)' } },
              top === null ? '—' : top.model,
            ),
            h(
              'div',
              { style: styles.meta },
              h('span', null, top === null ? '—' : money(top.usd)),
              h('span', null, top === null ? '' : t('callsCount', { value: new Intl.NumberFormat(locale).format(top.requests) })),
            ),
          ),
        ),
      );
    }

    /** @param {number} value */
    function percentOf(value) {
      return `${Math.round((value ?? 0) * 100)}%`;
    }

    /**
     * Purchased credit: what on-demand left, and how much of the cycle it paid.
     *
     * The provider has no purchase list, so this card never claims one. It shows
     * the balance the account endpoint reports and the part of the cycle spend
     * the summary attributes to that bucket.
     */
    function PurchasedCard(props) {
      const { t, account, money, percent } = props;
      const purchased = account?.purchased;
      if (purchased === null || purchased === undefined) return null;
      const cycle = account.cycleTotals;
      const share = cycle !== null && cycle !== undefined && cycle.cost > 0 ? cycle.purchased / cycle.cost : null;
      const rows = [
        h('span', null, `${t('purchasedRemaining')}: ${money(purchased.remaining)}`),
        cycle !== null && cycle !== undefined && cycle.purchased > 0
          ? h('span', null, `${t('purchasedSpent')}: ${money(cycle.purchased)}`)
          : h('span', null, t('purchasedNone')),
      ];
      if (share !== null && share > 0) rows.push(h('span', null, t('purchasedShare', { value: percent(share) })));
      return h(
        'div',
        { style: styles.card, 'data-purchased': true },
        h('div', { style: styles.cardLabel }, t('purchasedTitle')),
        h(
          'div',
          { style: styles.money },
          money(purchased.remaining),
          h('span', { style: styles.moneySmall }, ` ${t('purchasedLeft')}`),
        ),
        h('div', { style: styles.meta }, rows),
        purchased.spentToday !== null && purchased.spentToday !== undefined
          ? h('div', { style: styles.meta }, h('span', null, `${t('today')}: ${money(purchased.spentToday)}`))
          : null,
      );
    }

    /**
     * The membership card: the estimate, the verdict and the models involved.
     *
     * The estimate is local arithmetic over the published member rates. The
     * verdict only says "applied" when the provider's own plan spend matches
     * that arithmetic; anything else is reported as an estimate, because a
     * saving that cannot be confirmed is worse than an honest "cannot tell".
     */
    function MoatCard(props) {
      const { t, account, money, percent } = props;
      const moat = account?.moat;
      if (moat === null || moat === undefined || moat.membership === null) return null;
      const estimate = moat.estimate ?? {};
      const applied = moat.applied === 'provider';
      return h(
        'div',
        { style: styles.card, 'data-moat': true },
        h(
          'div',
          { style: { display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'baseline' } },
          h('span', { style: styles.cardLabel }, `${moat.membership.label} · ${t('moatSaved')}`),
          h(
            Tooltip,
            { label: applied ? t('moatAppliedHint') : t('moatEstimateHint'), side: 'top' },
            h(
              'span',
              { style: { display: 'inline-flex' } },
              h(Tag, { tone: applied ? 'success' : 'outline' }, applied ? t('moatApplied') : t('moatEstimate')),
            ),
          ),
        ),
        h(
          'div',
          { style: styles.money },
          money(estimate.savedUsd ?? 0),
          h('span', { style: styles.moneySmall }, estimate.calls > 0 ? ` · ${t('moatCalls', { value: estimate.calls })}` : ` · ${t('moatNoCalls')}`),
        ),
        h(
          'div',
          { style: styles.meta },
          h('span', null, `${t('moatListPrice')}: ${money(estimate.listUsd ?? 0)}`),
          h('span', null, `${t('moatMemberPrice')}: ${money(estimate.memberUsd ?? 0)}`),
          estimate.savedShare > 0 ? h('span', null, percent(estimate.savedShare)) : null,
        ),
        Array.isArray(estimate.models) && estimate.models.length > 0
          ? h(
              'div',
              { style: { ...styles.meta, flexWrap: 'wrap' } },
              estimate.models.slice(0, 4).map((model) => h('span', { key: model, style: styles.mono }, model)),
            )
          : null,
        moat.membership.perMonthUsd > 0
          ? h('div', { style: styles.meta }, h('span', null, t('moatSubscription', { value: money(moat.membership.perMonthUsd) })))
          : null,
      );
    }

    /**
     * The cycle history the Host keeps, because the provider has no statement.
     *
     * The newest cycle is the one on screen, so the table answers "where did the
     * last months go" without a second view.
     */
    function CyclesSection(props) {
      const { t, account, money, stamp, narrow } = props;
      const cycles = Array.isArray(account?.cycles) ? account.cycles : [];
      if (cycles.length === 0) return null;
      const rows = cycles.slice(0, 12);
      const cell = (content, key) => h('td', { key, style: styles.td }, content);
      return h(
        'div',
        { style: styles.section, 'data-cycles': true },
        h(
          'div',
          { style: { ...styles.sectionHead, flexDirection: narrow ? 'column' : 'row', alignItems: narrow ? 'flex-start' : 'baseline', gap: narrow ? 2 : 10 } },
          h('h2', { style: styles.sectionTitle }, t('cycles')),
          h('span', { style: styles.sectionHint }, t('cyclesHint')),
        ),
        h(
          'div',
          { style: styles.tableWrap },
          h(
            'table',
            { style: styles.table },
            h(
              'thead',
              null,
              h(
                'tr',
                null,
                h('th', { style: { ...styles.th, ...styles.thLeft } }, t('cycle')),
                h('th', { style: styles.th }, t('plan')),
                h('th', { style: styles.th }, t('purchased')),
                h('th', { style: styles.th }, t('balance')),
              ),
            ),
            h(
              'tbody',
              null,
              rows.map((entry, index) =>
                h(
                  'tr',
                  { key: `${entry.accountId}:${entry.start}` },
                  h('td', { style: { ...styles.td, ...styles.tdLeft } }, `${stamp(entry.start)} – ${stamp(entry.end)}`),
                  cell(money(entry.spend?.monthly ?? 0)),
                  cell(money(entry.spend?.purchased ?? 0)),
                  cell(index === 0 ? money(entry.balances?.purchasedRemaining ?? 0) : t('cycleClosed')),
                ),
              ),
            ),
          ),
        ),
      );
    }

    function ModelTable(props) {
      const { models, total, t, money, tokens, exactTokens, narrow, locale } = props;
      const sum = total > 0 ? total : models.reduce((acc, item) => acc + (item.usd ?? 0), 0);
      const requests = new Intl.NumberFormat(locale);
      const share = (item) => (sum > 0 && item.usd !== null ? Math.min(100, Math.round((item.usd / sum) * 100)) : 0);

      if (narrow) {
        return h(
          'div',
          { style: { display: 'grid', gap: 8 } },
          models.map((item) =>
            h(
              'div',
              { key: item.model, style: styles.listCard },
              h(
                'div',
                { style: styles.listHead },
                h(
                  'span',
                  { style: styles.mono },
                  item.model,
                  item.usd === null
                    ? h('span', { style: { display: 'inline-flex', marginLeft: 6 } }, h(Tag, { tone: 'warning' }, t('unpriced')))
                    : null,
                ),
                h('span', { style: { fontVariantNumeric: 'tabular-nums', flex: 'none' } }, money(item.usd)),
              ),
              h(
                'div',
                { style: styles.listMeta },
                h('span', null, `${requests.format(item.requests)} ${t('calls')}`),
                h('span', { title: exactTokens(item.tokens.input) }, `${t('input')} ${tokens(item.tokens.input)}`),
                h('span', { title: exactTokens(item.tokens.cacheRead) }, `${t('cache')} ${tokens(item.tokens.cacheRead)}`),
                h('span', { title: exactTokens(item.tokens.output) }, `${t('output')} ${tokens(item.tokens.output)}`),
              ),
              h('div', { style: { ...styles.bar, marginTop: 8 } }, h('div', { style: { ...styles.barFill, width: `${share(item)}%` } })),
            ),
          ),
        );
      }

      return h(
        'div',
        { style: styles.tableWrap },
        h(
          'table',
          { style: styles.table },
          h(
            'thead',
            null,
            h(
              'tr',
              null,
              h('th', { style: { ...styles.th, ...styles.thLeft } }, t('model')),
              h('th', { style: styles.th }, t('calls')),
              h('th', { style: styles.th }, t('input')),
              h('th', { style: styles.th }, t('cache')),
              h('th', { style: styles.th }, t('output')),
              h('th', { style: styles.th }, t('cost')),
              h('th', { style: { ...styles.th, width: '18%' } }, t('share')),
            ),
          ),
          h(
            'tbody',
            null,
            models.map((item) =>
              h(
                'tr',
                { key: item.model },
                h(
                  'td',
                  { style: { ...styles.td, ...styles.tdLeft } },
                  h('span', { style: styles.mono }, item.model),
                  item.usd === null
                    ? h('span', { style: { display: 'inline-flex', marginLeft: 6 } }, h(Tag, { tone: 'warning' }, t('unpriced')))
                    : null,
                ),
                h('td', { style: styles.td }, requests.format(item.requests)),
                h('td', { style: styles.td, title: exactTokens(item.tokens.input) }, tokens(item.tokens.input)),
                h('td', { style: styles.td, title: exactTokens(item.tokens.cacheRead) }, tokens(item.tokens.cacheRead)),
                h('td', { style: styles.td, title: exactTokens(item.tokens.output) }, tokens(item.tokens.output)),
                h('td', { style: styles.td }, money(item.usd)),
                h(
                  'td',
                  { style: styles.td },
                  h('div', { style: { ...styles.bar, marginTop: 0 } }, h('div', { style: { ...styles.barFill, width: `${share(item)}%` } })),
                ),
              ),
            ),
          ),
        ),
      );
    }

    // --- settings page ------------------------------------------------------
    // Bundled configuration page rendered by the Plugins panel. Fields are
    // live/volatile on the Host schema and are written through the shared
    // configForms service; the draft lives in this parent so switching tabs
    // preserves unsaved edits.

    const SETTINGS_GENERAL_FIELDS = [
      { kind: 'text', path: ['timeZone'], label: 'fieldTimeZone', hint: 'hintTimeZone', validate: validateTimeZone, errorKey: 'settingsInvalidTimeZone' },
      { kind: 'number', path: ['refreshSeconds'], label: 'fieldRefreshSeconds', hint: 'hintRefreshSeconds', min: 10, max: 3600 },
    ];

    const SETTINGS_REMOTE_FIELDS = [
      { kind: 'switch', path: ['remote', 'enabled'], label: 'fieldRemoteEnabled', hint: 'hintRemoteEnabled' },
      { kind: 'text', path: ['remote', 'credential'], label: 'fieldRemoteCredential', hint: 'hintRemoteCredential' },
      { kind: 'text', path: ['remote', 'baseURL'], label: 'fieldRemoteBaseURL', hint: 'hintRemoteBaseURL' },
      { kind: 'number', path: ['remote', 'timeoutMs'], label: 'fieldTimeoutMs', hint: 'hintTimeoutMs', min: 1000, max: 30000 },
      { kind: 'number', path: ['remote', 'cacheSeconds'], label: 'fieldCacheSeconds', hint: 'hintCacheSeconds', min: 10, max: 600 },
      { kind: 'switch', path: ['remote', 'creditsHistory'], label: 'fieldCreditsHistory', hint: 'hintCreditsHistory' },
      { kind: 'number', path: ['remote', 'cyclesKept'], label: 'fieldCyclesKept', hint: 'hintCyclesKept', min: 1, max: 120 },
    ];

    const SETTINGS_FIELDS = [...SETTINGS_GENERAL_FIELDS, ...SETTINGS_REMOTE_FIELDS];

    function validateTimeZone(value) {
      const text = String(value ?? '').trim();
      if (text.length === 0) return false;
      try {
        new Intl.DateTimeFormat('en', { timeZone: text }).format(new Date());
        return true;
      } catch {
        return false;
      }
    }

    function pathKey(path) {
      return path.join('.');
    }

    function getAt(object, path) {
      let current = object;
      for (const key of path) {
        if (current === null || current === undefined || typeof current !== 'object') return undefined;
        current = current[key];
      }
      return current;
    }

    function setAt(object, path, value) {
      let current = object;
      for (let index = 0; index < path.length - 1; index += 1) {
        const key = path[index];
        if (current[key] === null || current[key] === undefined || typeof current[key] !== 'object') current[key] = {};
        current = current[key];
      }
      current[path[path.length - 1]] = value;
    }

    function cloneDraft(value) {
      if (Array.isArray(value)) return value.map(cloneDraft);
      if (value !== null && typeof value === 'object') {
        return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, cloneDraft(child)]));
      }
      return value;
    }

    function finiteNumber(value, fallback) {
      return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
    }

    function settingsBaseFrom(value) {
      const source = value !== null && typeof value === 'object' ? value : {};
      const remote = source.remote !== null && typeof source.remote === 'object' ? source.remote : {};
      return {
        timeZone: typeof source.timeZone === 'string' ? source.timeZone : 'America/Sao_Paulo',
        refreshSeconds: finiteNumber(source.refreshSeconds, 60),
        remote: {
          enabled: remote.enabled !== false,
          credential: typeof remote.credential === 'string' ? remote.credential : '',
          baseURL: typeof remote.baseURL === 'string' ? remote.baseURL : '',
          timeoutMs: finiteNumber(remote.timeoutMs, 8000),
          cacheSeconds: finiteNumber(remote.cacheSeconds, 60),
          creditsHistory: remote.creditsHistory !== false,
          cyclesKept: finiteNumber(remote.cyclesKept, 24),
        },
      };
    }

    function displayValue(field, raw) {
      if (field.kind === 'switch') return raw === true;
      return raw === undefined || raw === null ? '' : String(raw);
    }

    function planSettings(fields, current, base) {
      const errors = {};
      const ops = [];
      for (const field of fields) {
        const name = pathKey(field.path);
        const raw = getAt(current, field.path);
        const baseRaw = getAt(base, field.path);
        if (field.kind === 'switch') {
          const next = raw === true;
          if (next !== (baseRaw === true)) ops.push({ op: 'set', path: field.path, value: next });
          continue;
        }
        if (field.kind === 'number') {
          const text = raw === undefined || raw === null ? '' : String(raw).trim();
          const next = Number(text);
          if (text === '' || !Number.isFinite(next) || next < field.min || next > field.max) {
            errors[name] = 'settingsInvalidNumber';
          } else if (next !== baseRaw) {
            ops.push({ op: 'set', path: field.path, value: next });
          }
          continue;
        }
        const next = raw === undefined || raw === null ? '' : String(raw);
        if (typeof field.validate === 'function' && !field.validate(next)) {
          errors[name] = field.errorKey ?? 'settingsInvalidNumber';
        } else if (next !== baseRaw) {
          ops.push({ op: 'set', path: field.path, value: next.trim() });
        }
      }
      return { errors, ops };
    }

    function BundleSettings(props) {
      const t = typeof props.t === 'function' ? props.t : (key) => key;
      const appCtx = props.appCtx;
      const form = React.useMemo(() => {
        try {
          const service = appCtx && typeof appCtx.get === 'function' ? appCtx.get('configForms') : undefined;
          const candidate = service && typeof service.get === 'function' ? service.get(PANEL_ID) : undefined;
          if (
            candidate !== null &&
            candidate !== undefined &&
            typeof candidate.getSnapshot === 'function' &&
            typeof candidate.subscribe === 'function' &&
            typeof candidate.mutate === 'function'
          ) {
            return candidate;
          }
          return undefined;
        } catch {
          return undefined;
        }
      }, [appCtx]);
      const [snapshot, setSnapshot] = React.useState(() => (form === undefined ? null : form.getSnapshot()));
      const [tab, setTab] = React.useState('general');
      const [draft, setDraft] = React.useState(null);
      const [saving, setSaving] = React.useState(false);
      const [saved, setSaved] = React.useState(false);
      const [error, setError] = React.useState(null);

      React.useEffect(() => {
        if (form === undefined) return undefined;
        const unsubscribe = form.subscribe(() => {
          setSnapshot(form.getSnapshot());
        });
        setSnapshot(form.getSnapshot());
        return typeof unsubscribe === 'function' ? unsubscribe : undefined;
      }, [form]);

      const shell = (children) => h('div', { 'data-plugin-settings': true, style: styles.settingsRoot }, children);

      if (form === undefined) {
        return shell([
          h('h2', { key: 'title', style: styles.settingsTitle }, t('settingsTitle')),
          h('p', { key: 'status', role: 'status', style: styles.note }, t('settingsUnavailablePage')),
        ]);
      }
      const status = snapshot?.status ?? 'loading';
      if (status === 'loading' || snapshot === null || snapshot === undefined || status === 'unavailable') {
        return shell([
          h('h2', { key: 'title', style: styles.settingsTitle }, t('settingsTitle')),
          h(
            'p',
            { key: 'status', role: 'status', style: styles.note },
            t(status === 'unavailable' ? 'settingsUnavailablePage' : 'settingsLoading'),
          ),
        ]);
      }

      const base = settingsBaseFrom(snapshot.value);
      const current = draft ?? base;
      const plan = draft === null ? { errors: {}, ops: [] } : planSettings(SETTINGS_FIELDS, current, base);
      const writable = snapshot.writable !== false;
      const invalid = Object.keys(plan.errors).length > 0;
      const dirty = draft !== null && (plan.ops.length > 0 || invalid);

      const editField = (path, next) => {
        setSaved(false);
        setError(null);
        setDraft((existing) => {
          const nextDraft = cloneDraft(existing ?? base);
          setAt(nextDraft, path, next);
          return nextDraft;
        });
      };

      const discard = () => {
        setDraft(null);
        setError(null);
        setSaved(false);
      };

      const save = () => {
        if (saving || !writable || !dirty || invalid) return;
        setSaving(true);
        setError(null);
        setSaved(false);
        Promise.resolve()
          .then(() => form.mutate(plan.ops, snapshot.revision))
          .then((accepted) => {
            if (accepted) {
              setSnapshot(form.getSnapshot());
              setDraft(null);
              setSaved(true);
            } else {
              setError(t('settingsSaveFailed'));
            }
          })
          .catch(() => {
            setError(t('settingsSaveFailed'));
          })
          .finally(() => {
            setSaving(false);
          });
      };

      const tabItems = [
        { value: 'general', label: t('settingsTabGeneral'), id: `${SETTINGS_FORM_ID}-tab-general`, panelId: `${SETTINGS_FORM_ID}-panel-general` },
        { value: 'remote', label: t('settingsTabRemote'), id: `${SETTINGS_FORM_ID}-tab-remote`, panelId: `${SETTINGS_FORM_ID}-panel-remote` },
      ];
      const activeTab = tabItems.find((item) => item.value === tab) ?? tabItems[0];
      const visibleFields = activeTab.value === 'general' ? SETTINGS_GENERAL_FIELDS : SETTINGS_REMOTE_FIELDS;
      const disabled = !writable || saving;

      const renderField = (field) => {
        const name = pathKey(field.path);
        const id = `${SETTINGS_FORM_ID}-${name.replace(/\./g, '-')}`;
        const raw = getAt(current, field.path);
        const fieldError = plan.errors[name];
        if (field.kind === 'switch') {
          return h(
            'div',
            { key: name, style: styles.field },
            h('span', { style: styles.fieldLabel }, t(field.label)),
            h(
              'div',
              { style: { display: 'flex', alignItems: 'center' } },
              h(Switch, {
                checked: raw === true,
                onChange: (next) => editField(field.path, next),
                label: t(field.label),
                disabled,
              }),
            ),
            h('p', { style: styles.note }, t(field.hint)),
          );
        }
        const isNumber = field.kind === 'number';
        return h(
          'div',
          { key: name, style: styles.field },
          h('label', { htmlFor: id, style: styles.fieldLabel }, t(field.label)),
          h(Input, {
            id,
            type: isNumber ? 'number' : 'text',
            value: displayValue(field, raw),
            ...(isNumber ? { min: field.min, max: field.max, step: 'any', inputMode: 'decimal' } : {}),
            'aria-label': t(field.label),
            ...(fieldError ? { 'aria-invalid': true } : {}),
            disabled,
            onChange: (event) => editField(field.path, event.target.value),
          }),
          fieldError
            ? h('p', { role: 'status', style: styles.fieldError }, t(fieldError))
            : h('p', { style: styles.note }, t(field.hint)),
        );
      };

      const panel = h(
        'div',
        {
          role: 'tabpanel',
          id: activeTab.panelId,
          'aria-labelledby': activeTab.id,
          style: styles.settingsCard,
        },
        visibleFields.map(renderField),
        activeTab.value === 'general' ? h('p', { style: styles.note }, t('settingsNote')) : null,
      );

      const footer = h(
        'div',
        { style: styles.settingsFooter },
        h(
          Button,
          {
            variant: 'primary',
            size: 'sm',
            disabled: !writable || !dirty || invalid || saving,
            onClick: save,
          },
          saving ? t('settingsSaving') : t('settingsSave'),
        ),
        h(
          Button,
          {
            variant: 'ghost',
            size: 'sm',
            disabled: !dirty || saving,
            onClick: discard,
          },
          t('settingsDiscard'),
        ),
        saved ? h(Tag, { tone: 'success' }, t('settingsSaved')) : null,
        error !== null ? h('p', { role: 'status', style: styles.fieldError }, error) : null,
      );

      return shell([
        h(
          'div',
          { key: 'head' },
          h('h2', { style: styles.settingsTitle }, t('settingsTitle')),
          h('p', { style: styles.note }, t('settingsIntro')),
        ),
        writable ? null : h('p', { key: 'readonly', role: 'status', style: styles.note }, t('settingsReadOnly')),
        h(SegmentedTabs, {
          key: 'tabs',
          items: tabItems,
          value: activeTab.value,
          onChange: setTab,
          label: t('settingsCategories'),
          size: 'sm',
        }),
        h('div', { key: 'panel' }, panel),
        h('div', { key: 'footer' }, footer),
      ]);
    }

    function apply(ctx, config) {
      const t = ctx.locale.bind(NS);
      ctx.effect(() => ctx.locale.register(NS, { en, pt, es, zh }), 'token-usage: dictionaries');
      ctx.slots.inject('sidebar.panellist', () =>
        ctx.slots.register(
          {
            name: 'sidebar.panellist',
            id: PANEL_ID,
            order: 20,
            locale: NS,
            label: () => t('panel'),
          },
          PanelIcon,
        ),
      );
      ctx.slots.inject('main', () =>
        ctx.slots.register(
          {
            name: 'main',
            key: PANEL_ID,
            locale: NS,
            inject: () => ({
              locale: ctx.locale.getLocale?.()?.active ?? 'en',
              refreshSeconds: syncedValue(config?.refreshSeconds, 60),
              refreshSecondsRef: config?.refreshSeconds,
              openSettings: () => openPluginSettings(ctx, PACKAGE_NAME),
            }),
          },
          Panel,
        ),
      );
      ctx.slots.inject('plugins.bundle.config', () =>
        ctx.slots.register(
          {
            name: 'plugins.bundle.config',
            key: PACKAGE_NAME,
            locale: NS,
            inject: () => ({ appCtx: ctx }),
          },
          BundleSettings,
        ),
      );
    }

    return { inject: ['slots', 'locale'], apply };
  },
});
