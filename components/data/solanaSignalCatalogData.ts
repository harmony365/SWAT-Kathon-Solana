// Descripcion: components/data/solanaSignalCatalogData.ts - codigo del sistema SWAT Protocol Web3
// Autor: Moises J. Ramos Z.
// Correo: moisesiberico@gmail.com
// X: moisesiberico
// IG: moisesiberico
// Telegram: moisesiberico
// Discord: moisesiberico
// LinkedIn: linkedin.com/in/moisesjesusramoszabala
// Fecha de creacion: 2026-03-23
// Fecha ultima modificacion: 2026-04-23
// ---------
// Colaborador:
//
export type SolanaSignalSeverity = 'low' | 'medium' | 'high' | 'critical';

export type SolanaSignal = {
  id: string;
  chain?: string;
  category?: string;
  subcategory?: string;
  severity_hint?: SolanaSignalSeverity | string;
  default_weight?: number;
  description?: string;
  detection_method?: string;
  false_positive?: string;
  incident_ref?: string;
  instruction?: string;
  program_id?: string;
  account_type?: string;
  rpc_method?: string;
};

export const SOLANA_SIGNAL_CATALOG_META = {
  catalogVersion: '0.1',
  chain: 'solana',
  totalSignals: 56,
  categories: [
  "program_control",
  "account_model",
  "token_spl",
  "defi_amm",
  "oracle",
  "mev",
  "cpi",
  "bridge",
  "governance",
  "behavioral"
],
  countsBySeverity: {
  "critical": 14,
  "medium": 19,
  "high": 20,
  "low": 3
}
} as const;

export const SOLANA_SIGNAL_CATALOG: SolanaSignal[] = [
  {
    "id": "upgrade_authority_change",
    "chain": "solana",
    "category": "program_control",
    "subcategory": "authority",
    "severity_hint": "critical",
    "default_weight": 0.25,
    "description": "La upgrade authority de un programa upgradeable fue transferida a una nueva dirección. Quien controla la upgrade authority puede redesplegar cualquier lógica sin limitación. Es el cambio de control más crítico posible en Solana — equivale a transferir ownership del proxy en EVM pero con impacto inmediato sobre todos los accounts del programa.",
    "detection_method": "Monitorear instrucción SetAuthority en BPFLoaderUpgradeable sobre accounts de tipo ProgramData. Campo authority_type = 2 (Upgradeable).",
    "false_positive": "Transferencia planificada a un multisig más seguro. Siempre debe venir acompañada de anuncio público previo y verificable.",
    "incident_ref": "Wormhole 2022 — acceso a upgrade authority permitió desplegar validación falsa",
    "instruction": "SetAuthority",
    "program_id": "BPFLoaderUpgradeab1e11111111111111111111111",
    "account_type": "ProgramData"
  },
  {
    "id": "program_redeployment",
    "chain": "solana",
    "category": "program_control",
    "subcategory": "upgrade",
    "severity_hint": "critical",
    "default_weight": 0.28,
    "description": "El bytecode de un programa fue actualizado via instrucción Upgrade del BPFLoaderUpgradeable. Toda la lógica del programa cambia desde ese slot. Si no hay anuncio previo, timelock o proceso de gobernanza verificable, es la señal de mayor impacto en Solana — cualquier comportamiento futuro del programa es desconocido hasta análisis forense del nuevo binario.",
    "detection_method": "Instrucción Upgrade en BPFLoaderUpgradeable. Monitorear cambios en el campo last_deployed_slot del account ProgramData.",
    "false_positive": "Upgrades de mantenimiento rutinarios anunciados en Discord/Twitter/governance. Siempre verificar que exista commit hash público del nuevo binario.",
    "incident_ref": "Wormhole Feb 2022 ($320M) — programa bridge explotado via lógica de validación",
    "instruction": "Upgrade",
    "program_id": "BPFLoaderUpgradeab1e11111111111111111111111",
    "account_type": "ProgramData"
  },
  {
    "id": "upgrade_authority_set_to_null",
    "chain": "solana",
    "category": "program_control",
    "subcategory": "authority",
    "severity_hint": "medium",
    "default_weight": 0.08,
    "description": "La upgrade authority fue establecida a null — programa se vuelve inmutable. Generalmente positivo (reduce superficie de ataque), pero puede ser señal de un atacante que ya desplegó código malicioso y quiere impedir reversión. Evaluar siempre en contexto con actividad reciente del programa.",
    "detection_method": "SetAuthority con new_authority = None en ProgramData account.",
    "false_positive": "Equipos que intencionalmente inmutabilizan su protocolo como garantía de seguridad. Común en protocolos maduros.",
    "instruction": "SetAuthority"
  },
  {
    "id": "program_data_account_change",
    "chain": "solana",
    "category": "program_control",
    "subcategory": "state",
    "severity_hint": "critical",
    "default_weight": 0.22,
    "description": "El account ProgramData fue modificado fuera del flujo de upgrade estándar. Puede indicar escritura directa no autorizada al estado del programa o manipulación del campo deployment_slot / last_modified_slot.",
    "detection_method": "Comparar slots de modificación de ProgramData contra upgrades conocidos. Cualquier delta no justificado por una instrucción Upgrade es anomalía.",
    "account_type": "ProgramData"
  },
  {
    "id": "program_close",
    "chain": "solana",
    "category": "program_control",
    "subcategory": "lifecycle",
    "severity_hint": "high",
    "default_weight": 0.2,
    "description": "Un programa upgradeable fue cerrado — sus accounts eliminados y lamports recuperados. El program ID queda inaccesible pero puede ser reclamado. Si hay fondos de usuarios asociados a ese programa, puede representar pérdida definitiva. También puede usarse para borrar evidencia post-exploit.",
    "detection_method": "Instrucción Close en BPFLoaderUpgradeable. Monitorear desaparición de ProgramData accounts en protocolos activos.",
    "false_positive": "Deprecación planificada de una versión antigua de un protocolo.",
    "instruction": "Close"
  },
  {
    "id": "buffer_account_deploy",
    "chain": "solana",
    "category": "program_control",
    "subcategory": "staging",
    "severity_hint": "high",
    "default_weight": 0.18,
    "description": "Un Buffer account nuevo fue creado y está siendo cargado con bytecode. Los Buffer accounts son el staging area antes de un upgrade. Su presencia indica que un upgrade está siendo preparado — monitorearlo antes de que se ejecute la instrucción Upgrade es ventana de detección temprana.",
    "detection_method": "Instrucción InitializeBuffer o Write en BPFLoaderUpgradeable. Buffer authority = quien puede completar el upgrade.",
    "false_positive": "Desarrollo normal en cualquier protocolo upgradeable. Solo es señal cuando el buffer authority es desconocido o de alto riesgo.",
    "instruction": "Write",
    "account_type": "Buffer"
  },
  {
    "id": "program_authority_mismatch",
    "chain": "solana",
    "category": "program_control",
    "subcategory": "authority",
    "severity_hint": "high",
    "default_weight": 0.2,
    "description": "La upgrade authority del programa no coincide con la entidad de governance conocida del protocolo. Puede indicar que el control fue tomado silenciosamente sin actualización de documentación pública.",
    "detection_method": "Comparar upgrade_authority en ProgramData contra registry de entidades conocidas en SWAT. Delta = anomalía."
  },
  {
    "id": "account_closure",
    "chain": "solana",
    "category": "account_model",
    "subcategory": "lifecycle",
    "severity_hint": "high",
    "default_weight": 0.2,
    "description": "Un account fue cerrado — su discriminador borrado y lamports transferidos al destination. En protocolos DeFi esto puede representar extracción de fondos de positions, vaults o pools. Patrón común en rug pulls que operan via cierre masivo de accounts de liquidez.",
    "detection_method": "Monitorear accounts que cambian de data_len > 0 a 0, combinado con transferencia de lamports al authority/owner.",
    "false_positive": "Usuarios cerrando sus propias token accounts para recuperar rent. Discriminar por owner y tamaño de la transferencia."
  },
  {
    "id": "lamport_drain",
    "chain": "solana",
    "category": "account_model",
    "subcategory": "flow",
    "severity_hint": "high",
    "default_weight": 0.2,
    "description": "El balance SOL de un account program-owned cayó a cero o cerca de cero sin que exista una instrucción de withdraw iniciada por el usuario. Puede indicar que un atacante encontró un path para drenar el account directamente, o que se explotó una vulnerabilidad en el manejo de lamports del programa.",
    "detection_method": "Monitorear cambios de balance en accounts PDA de protocolos DeFi. Alertar cuando balance < rent_minimum sin instrucción de usuario correspondiente.",
    "false_positive": "Protocolo retirando fondos a treasury en operación normal.",
    "incident_ref": "Varios exploits de Solana DeFi 2022-2023 vía lamport drain directo"
  },
  {
    "id": "pda_ownership_change",
    "chain": "solana",
    "category": "account_model",
    "subcategory": "authority",
    "severity_hint": "critical",
    "default_weight": 0.22,
    "description": "El owner de un Program Derived Address fue reasignado a un programa diferente. Los PDAs son deterministas y su owner define quién puede modificarlos. Un cambio de owner no autorizado da control total del account al nuevo programa — equivale a tomar posesión de fondos o estado.",
    "detection_method": "Instrucción Assign en System Program sobre accounts PDA. Monitorear cambios en el campo owner de accounts con seeds conocidas.",
    "instruction": "Assign",
    "program_id": 1.1111111111111112e+31
  },
  {
    "id": "account_reinitialization",
    "chain": "solana",
    "category": "account_model",
    "subcategory": "state",
    "severity_hint": "critical",
    "default_weight": 0.22,
    "description": "Un account existente fue reinicializado — su discriminador fue sobreescrito con un tipo diferente. Esto puede permitir a un atacante reutilizar un account legítimo como si fuera de un tipo diferente, bypasseando validaciones de tipo. Conocido como \"account reinitialization attack\" en literatura de seguridad de Anchor/Solana.",
    "detection_method": "Monitorear cambios en los primeros 8 bytes (discriminador) de accounts de programas Anchor. Cualquier cambio de discriminador en account activo = crítico.",
    "false_positive": "Prácticamente ninguno. Esta operación no debería ocurrir en producción.",
    "incident_ref": "Clase de vulnerabilidad documentada en Anchor security checklist"
  },
  {
    "id": "rent_exempt_violation",
    "chain": "solana",
    "category": "account_model",
    "subcategory": "state",
    "severity_hint": "medium",
    "default_weight": 0.1,
    "description": "El balance de un account cayó por debajo del mínimo rent-exempt sin que el account sea cerrado formalmente. Accounts en este estado pueden ser eliminados por el runtime en cualquier slot, perdiendo datos y fondos. También puede indicar drain parcial intencional.",
    "detection_method": "Comparar balance actual contra rent_exempt_minimum del account según su data_len. Umbral: balance < rent_minimum * 1.05.",
    "rpc_method": "getAccountInfo"
  },
  {
    "id": "system_program_transfer_anomaly",
    "chain": "solana",
    "category": "account_model",
    "subcategory": "flow",
    "severity_hint": "high",
    "default_weight": 0.16,
    "description": "Transferencia de SOL via System Program desde un account programa-owned hacia una dirección desconocida, sin instrucción de usuario verificable en el mismo transaction. Indica que el programa está transfiriendo fondos de forma autónoma fuera de sus flows normales.",
    "detection_method": "Monitorear instrucción Transfer del System Program donde from_account está owned por un programa DeFi conocido.",
    "instruction": "Transfer",
    "program_id": 1.1111111111111112e+31
  },
  {
    "id": "mint_authority_transfer",
    "chain": "solana",
    "category": "token_spl",
    "subcategory": "authority",
    "severity_hint": "high",
    "default_weight": 0.2,
    "description": "La mint authority de un token SPL fue transferida a una nueva dirección. La mint authority puede acuñar suministro ilimitado del token. Si se transfiere a un EOA o programa desconocido, el token está comprometido — cualquier cantidad puede ser acuñada y vendida.",
    "detection_method": "SetAuthority con authority_type = MintTokens sobre Mint account. Monitorear cuando new_authority ≠ programa de gobernanza conocido.",
    "false_positive": "Transferencia a DAO o multisig como parte de descentralización planificada.",
    "instruction": "SetAuthority",
    "program_id": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
    "account_type": "Mint"
  },
  {
    "id": "freeze_authority_transfer",
    "chain": "solana",
    "category": "token_spl",
    "subcategory": "authority",
    "severity_hint": "high",
    "default_weight": 0.18,
    "description": "La freeze authority de un token SPL fue transferida. Quien la controla puede congelar cualquier token account de cualquier holder — impidiendo transferencias. Si cae en manos maliciosas, puede usarse para paralizar a todos los holders antes de un rug pull o como vector de extorsión.",
    "detection_method": "SetAuthority con authority_type = FreezeAccount sobre Mint account.",
    "false_positive": "Tokens regulados (stablecoins, tokens KYC) que por diseño tienen freeze authority para compliance.",
    "instruction": "SetAuthority",
    "program_id": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
  },
  {
    "id": "spl_token_freeze",
    "chain": "solana",
    "category": "token_spl",
    "subcategory": "action",
    "severity_hint": "high",
    "default_weight": 0.2,
    "description": "Un token account específico fue congelado usando la freeze authority. Impide que el holder transfiera sus tokens. Cuando se aplica a múltiples accounts simultáneamente o en combinación con otras señales, puede indicar preparación para rug pull o secuestro de fondos.",
    "detection_method": "Instrucción FreezeAccount en SPL Token Program. Alertar cuando se congela > 3 accounts en una misma tx o en ventana de 5 minutos.",
    "false_positive": "Plataformas de préstamo que congelan colateral durante liquidación. KYC/compliance en tokens regulados.",
    "instruction": "FreezeAccount",
    "program_id": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
  },
  {
    "id": "spl_token_thaw",
    "chain": "solana",
    "category": "token_spl",
    "subcategory": "action",
    "severity_hint": "medium",
    "default_weight": 0.12,
    "description": "Un token account congelado fue descongelado. Por sí sola es señal baja, pero el patrón freeze + thaw + transfer inmediato es indicador de manipulación de fondos o preparación de extracción coordinada.",
    "detection_method": "Instrucción ThawAccount en SPL Token Program. Correlacionar con FreezeAccount previo en el mismo account y transfer posterior.",
    "instruction": "ThawAccount",
    "program_id": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
  },
  {
    "id": "mint_authority_revoked",
    "chain": "solana",
    "category": "token_spl",
    "subcategory": "authority",
    "severity_hint": "medium",
    "default_weight": 0.08,
    "description": "La mint authority fue revocada (set to None) — token se vuelve de suministro fijo. Generalmente positivo. Pero si ocurre después de un mint_spike sospechoso, puede indicar que el atacante acuñó lo que necesitaba y eliminó la evidencia de que podría hacerlo de nuevo.",
    "detection_method": "SetAuthority con authority_type = MintTokens, new_authority = None.",
    "instruction": "SetAuthority"
  },
  {
    "id": "token_account_delegate_change",
    "chain": "solana",
    "category": "token_spl",
    "subcategory": "authority",
    "severity_hint": "high",
    "default_weight": 0.16,
    "description": "Un token account delegó su balance a una dirección externa via instrucción Approve. A diferencia de EVM donde los approvals son por cantidad específica, un delegate en SPL Token puede transferir hasta el amount aprobado en cualquier momento. Equivale a un allowance_spike en EVM pero más directo.",
    "detection_method": "Instrucción Approve en SPL Token Program. Alertar cuando delegate es una dirección desconocida o cuando amount = u64::MAX.",
    "false_positive": "Protocolos de staking y yield que requieren delegate para operar.",
    "instruction": "Approve",
    "program_id": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
  },
  {
    "id": "token22_transfer_hook_change",
    "chain": "solana",
    "category": "token_spl",
    "subcategory": "extension",
    "severity_hint": "high",
    "default_weight": 0.2,
    "description": "El transfer hook de un Token-2022 mint fue cambiado a un programa nuevo. Los transfer hooks se ejecutan en cada transferencia del token — si el hook apunta a código malicioso, cada transfer puede ser interceptada, drenada o bloqueada. Vector nuevo y creciente en Solana 2024+.",
    "detection_method": "Instrucción UpdateTransferHook en Token-2022 Program. Monitorear cambios en hook_program_id de mints activos.",
    "false_positive": "Upgrades de hook legítimos, típicamente acompañados de gobernanza.",
    "program_id": "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb"
  },
  {
    "id": "confidential_transfer_enable",
    "chain": "solana",
    "category": "token_spl",
    "subcategory": "extension",
    "severity_hint": "medium",
    "default_weight": 0.14,
    "description": "Las transferencias confidenciales (Token-2022 Confidential Transfers) fueron habilitadas en un mint. Esta extensión encripta amounts usando ElGamal — las transferencias son on-chain pero los montos son opacos. Puede usarse para oscurecer extracción de fondos de alta frecuencia.",
    "detection_method": "EnableConfidentialCredits en Token-2022 Program sobre mint activo en protocolos con TVL significativo.",
    "program_id": "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb"
  },
  {
    "id": "amm_pool_parameter_change",
    "chain": "solana",
    "category": "defi_amm",
    "subcategory": "config",
    "severity_hint": "high",
    "default_weight": 0.18,
    "description": "Los parámetros de un pool AMM fueron modificados: fees, tick ranges, límites de slippage o parámetros de invariante. Cambios inesperados pueden crear condiciones favorables para arbitraje o extracción dirigida contra LPs existentes.",
    "detection_method": "Instrucciones de configuración en Raydium AMM (SetParams), Orca Whirlpool (SetFeeRate, SetProtocolFeeRate), o Meteora DLMM.",
    "false_positive": "Actualizaciones de fee programadas por gobernanza del protocolo."
  },
  {
    "id": "concentrated_liquidity_out_of_range",
    "chain": "solana",
    "category": "defi_amm",
    "subcategory": "liquidity",
    "severity_hint": "medium",
    "default_weight": 0.12,
    "description": "Una posición de liquidez concentrada (CLMM) fue creada o modificada con un rango de precio muy estrecho o extremo, que no coincide con el precio actual de mercado. Puede indicar preparación para manipulación de precio o estrategia de LP asimétrica para capturar fondos.",
    "detection_method": "Instrucción OpenPosition en Orca Whirlpool o Raydium CLMM con tick_lower y tick_upper anómalos respecto al tick_current.",
    "false_positive": "Estrategias de LP legítimas de market makers profesionales."
  },
  {
    "id": "lp_position_single_sided",
    "chain": "solana",
    "category": "defi_amm",
    "subcategory": "liquidity",
    "severity_hint": "medium",
    "default_weight": 0.14,
    "description": "Posición LP creada con un solo token (100% en un lado). En pools balanceados esto es normal cuando el precio está fuera del rango, pero en pools nuevos o con TVL bajo puede indicar preparación para manipulación de precio via liquidez asimétrica.",
    "detection_method": "Monitorear AddLiquidity donde amount_a = 0 o amount_b = 0 en pools con TVL < $1M."
  },
  {
    "id": "pool_freeze_instruction",
    "chain": "solana",
    "category": "defi_amm",
    "subcategory": "admin",
    "severity_hint": "high",
    "default_weight": 0.18,
    "description": "Un pool AMM fue congelado via instrucción de admin — los swaps y/o los retiros de liquidez fueron deshabilitados. Si no hay comunicación pública asociada, esto puede indicar intento de atrapar fondos de LPs previo a una extracción.",
    "detection_method": "Instrucciones Freeze/Pause/Disable en programas AMM conocidos. Monitorear estado enabled/disabled de pool accounts.",
    "false_positive": "Protocolo pausando operaciones ante detección de exploit. Siempre evaluar si hay comunicación de emergencia pública."
  },
  {
    "id": "vault_withdrawal_without_user",
    "chain": "solana",
    "category": "defi_amm",
    "subcategory": "flow",
    "severity_hint": "critical",
    "default_weight": 0.25,
    "description": "Fondos fueron retirados de un vault o pool sin una instrucción correspondiente iniciada por el usuario/LP. Indica que el programa tiene lógica interna que puede mover fondos de forma autónoma — ya sea intencional (admin backdoor) o por exploit de lógica.",
    "detection_method": "Monitorear decrementos en balance de vault PDAs que no correspondan a instrucciones de withdraw del program interface conocido.",
    "incident_ref": "Patrón común en rugpulls de yield farms Solana 2021-2023"
  },
  {
    "id": "flash_loan_initiated",
    "chain": "solana",
    "category": "defi_amm",
    "subcategory": "lending",
    "severity_hint": "medium",
    "default_weight": 0.14,
    "description": "Flash loan iniciado en Solana. A diferencia de EVM, en Solana los flash loans son atómicos dentro de una transaction que puede contener múltiples instrucciones. Por sí solo no es malicioso, pero en combinación con price_manipulation o pyth_price_deviation es vector de ataque clásico.",
    "detection_method": "Instrucción FlashBorrow/FlashLoan en Solend, MarginFi, Kamino o equivalentes. Monitorear en misma tx instrucciones en oráculos.",
    "false_positive": "Arbitraje legítimo, liquidaciones, rebalanceos."
  },
  {
    "id": "perp_position_size_anomaly",
    "chain": "solana",
    "category": "defi_amm",
    "subcategory": "derivatives",
    "severity_hint": "high",
    "default_weight": 0.18,
    "description": "Una posición en mercados de perpetuos (Drift, Mango, Zeta) supera el umbral del 5% del open interest total en el mercado correspondiente. Concentración extrema que puede ser precursora de squeeze, oracle manipulation o liquidación en cascada dirigida.",
    "detection_method": "Monitorear tamaño de posiciones en Drift Protocol, Mango v4, Zeta Markets. Alertar cuando una wallet supera 5% del open interest total.",
    "incident_ref": "Mango Markets exploit Oct 2022 — posición masiva en MNGO para manipular oracle"
  },
  {
    "id": "pyth_price_deviation",
    "chain": "solana",
    "category": "oracle",
    "subcategory": "feed",
    "severity_hint": "critical",
    "default_weight": 0.25,
    "description": "El precio reportado por un Pyth price account se desvió más del 2% respecto a la media de publishers en el mismo slot, o más del 3% respecto a Switchboard para el mismo par. Precursor directo de oracle manipulation. El exploit de Mango Markets fue exactamente esto: precio MNGO en Pyth manipulado para inflar colateral.",
    "detection_method": "Comparar price field en Pyth Price account contra aggregate_price y contra feed equivalente de Switchboard. Monitorear confidence interval — si es >2% del precio, feed es poco confiable.",
    "false_positive": "Eventos de alta volatilidad de mercado real. Distinguir via volumen on-chain y datos de CEX como referencia.",
    "incident_ref": "Mango Markets Oct 2022 ($114M) — Pyth MNGO/USD manipulado",
    "account_type": "PriceAccount",
    "program_id": "FsJ3A3u2vn5cTVofAjvy6y5kwABJAqYWpe4975bi2epH"
  },
  {
    "id": "pyth_publisher_anomaly",
    "chain": "solana",
    "category": "oracle",
    "subcategory": "feed",
    "severity_hint": "high",
    "default_weight": 0.18,
    "description": "Un publisher de Pyth está reportando precios fuera del rango normal del consenso, o el número de publishers activos para un feed cayó por debajo del quorum mínimo. Quorum reducido = price más manipulable.",
    "detection_method": "Monitorear num_publishers y valid_slot en Pyth Price accounts. Alertar si num_publishers < quorum_threshold para feeds críticos.",
    "account_type": "PriceAccount"
  },
  {
    "id": "switchboard_feed_anomaly",
    "chain": "solana",
    "category": "oracle",
    "subcategory": "feed",
    "severity_hint": "high",
    "default_weight": 0.18,
    "description": "Un Switchboard oracle feed reportó un valor fuera del confidence interval esperado, o el feed no fue actualizado dentro de su staleness threshold. Feeds obsoletos son usados por protocolos que no verifican el campo timestamp — pueden representar precios de hace horas como actuales.",
    "detection_method": "Monitorear last_updated_timestamp en Switchboard feeds. Alertar si timestamp > staleness_threshold del protocolo consumidor.",
    "program_id": "SW1TCH7qEPTdLsDHRgPuMQjbQxKdH2aBStViMFnt64f"
  },
  {
    "id": "oracle_feed_ownership_change",
    "chain": "solana",
    "category": "oracle",
    "subcategory": "authority",
    "severity_hint": "critical",
    "default_weight": 0.24,
    "description": "El authority de un oracle feed (Pyth publisher account o Switchboard oracle account) fue transferido a una nueva dirección. Quien controla el authority puede modificar los precios publicados directamente. Vector crítico para ataques de oracle manipulation.",
    "detection_method": "SetAuthority sobre accounts Pyth ProductAccount o Switchboard OracleQueueAccount. Comparar contra registry de authorities conocidos."
  },
  {
    "id": "protocol_oracle_source_change",
    "chain": "solana",
    "category": "oracle",
    "subcategory": "config",
    "severity_hint": "high",
    "default_weight": 0.2,
    "description": "Un protocolo DeFi cambió su fuente de oracle — de Pyth a Switchboard, de un feed a otro, o hacia un oracle custom. Si el nuevo feed tiene menor liquidez en el mercado de referencia, es más manipulable. Si es un oracle custom sin publishers verificados, es maximamente peligroso.",
    "detection_method": "Cambios en campos de configuración de oracle_account o price_feed en accounts de estado de protocolos DeFi conocidos."
  },
  {
    "id": "jito_bundle_detected",
    "chain": "solana",
    "category": "mev",
    "subcategory": "bundle",
    "severity_hint": "medium",
    "default_weight": 0.14,
    "description": "Una transacción fue enviada via Jito block engine como parte de un bundle atómico. Los bundles garantizan orden de ejecución — herramienta neutral usada tanto para arbitraje legítimo como para sandwich attacks. Solo es señal de riesgo en combinación con price_manipulation u otras señales.",
    "detection_method": "Transacciones que incluyen tip al Jito tip account (8 posibles). Monitorear via Jito ShredStream API o bloques con múltiples txs del mismo fee payer en slots consecutivos.",
    "false_positive": "Arbitraje, liquidaciones, rebalanceos — todos usan Jito legitimamente. Siempre combinar con otras señales para scoring.",
    "program_id": "JitosoLana2mMSXtEBF5jaHaM3V2SGNjzGVPDqVQ2tS"
  },
  {
    "id": "sandwich_pattern_detected",
    "chain": "solana",
    "category": "mev",
    "subcategory": "sandwich",
    "severity_hint": "critical",
    "default_weight": 0.28,
    "description": "Patrón de sandwich confirmado: transacción A (mismo fee payer) compra el token X, luego la víctima swapea X→Y, luego transacción B (mismo fee payer) vende X — todo en el mismo slot o slots consecutivos. Extracción por slippage forzado. En Solana via Jito bundles la detección es más difícil porque no hay mempool visible.",
    "detection_method": "Analizar secuencias de swap en mismo pool dentro de ventana de 2 slots. Buscar wallet fee payer que aparece en tx[n] y tx[n+2] con dirección opuesta al swap de tx[n+1].",
    "incident_ref": "Patrón ampliamente documentado en Solana MEV research 2023"
  },
  {
    "id": "backrun_pattern_detected",
    "chain": "solana",
    "category": "mev",
    "subcategory": "backrun",
    "severity_hint": "medium",
    "default_weight": 0.14,
    "description": "Un bot ejecutó una transacción inmediatamente después de un swap grande, aprovechando el price impact para arbitraje. Legítimo en sí mismo, pero en volúmenes altos indica extraction sistemática de valor de usuarios.",
    "detection_method": "Tx de swap grande seguida en mismo slot por tx de swap opuesto en el mismo pool, por un fee payer diferente con historial de backrun."
  },
  {
    "id": "tip_account_spike",
    "chain": "solana",
    "category": "mev",
    "subcategory": "bundle",
    "severity_hint": "medium",
    "default_weight": 0.12,
    "description": "El volumen de tips a Jito tip accounts aumentó >10x respecto a la media horaria. Indica actividad MEV inusualmente alta — puede preceder o coincidir con un evento de manipulación de precio o sandwich masivo.",
    "detection_method": "Monitorear SOL recibido por los 8 Jito tip accounts en ventanas de 5min."
  },
  {
    "id": "validator_stake_concentration",
    "chain": "solana",
    "category": "mev",
    "subcategory": "consensus",
    "severity_hint": "medium",
    "default_weight": 0.12,
    "description": "Un validator o cluster de validators relacionados concentra >10% del stake activo. En combinación con Jito bundles, un validator con stake dominante puede censurar transacciones o garantizar inclusión de bundles con mayor certeza.",
    "detection_method": "Monitorear distribución de stake via getVoteAccounts. Alertar cuando identidad relacionada supera 10% del stake total.",
    "rpc_method": "getVoteAccounts",
    "false_positive": "Validators legítimos de alta reputación con stake orgánico."
  },
  {
    "id": "invoke_signed_unknown_program",
    "chain": "solana",
    "category": "cpi",
    "subcategory": "invocation",
    "severity_hint": "critical",
    "default_weight": 0.24,
    "description": "Un programa conocido realizó una CPI via invoke_signed hacia un programa no registrado o desplegado recientemente (<30 días). invoke_signed transfiere autoridad de PDA al programa invocado — si el programa destino es malicioso, puede operar con la autoridad del programa origen sobre sus PDAs.",
    "detection_method": "Analizar inner_instructions en bloques para detectar invoke_signed hacia program_ids no presentes en registry de programas verificados de SWAT.",
    "incident_ref": "Vector de inyección CPI documentado en múltiples audits Solana"
  },
  {
    "id": "cross_program_invocation_anomaly",
    "chain": "solana",
    "category": "cpi",
    "subcategory": "invocation",
    "severity_hint": "high",
    "default_weight": 0.18,
    "description": "Un programa conocido realizó una CPI a un programa que no está en su lista de dependencias conocidas o en su código verificado. Puede indicar que la lógica fue modificada para llamar a un programa proxy malicioso sin cambiar la interface externa del programa.",
    "detection_method": "Comparar program_ids en inner_instructions contra set de dependencias conocidas del programa principal. Cualquier nueva dependencia = anomalía."
  },
  {
    "id": "reentrancy_pattern_cpi",
    "chain": "solana",
    "category": "cpi",
    "subcategory": "invocation",
    "severity_hint": "critical",
    "default_weight": 0.22,
    "description": "Se detectó un patrón de reentrancy via CPI: programa A llama a B, B vuelve a llamar a A. Aunque Solana tiene protecciones contra reentrancy en ciertas condiciones, errores en el manejo de estado pueden permitir que este patrón sea explotado para double-spend o drain de fondos.",
    "detection_method": "Analizar árboles de CPI en inner_instructions buscando ciclos donde el mismo program_id aparece en múltiples niveles de profundidad.",
    "incident_ref": "Clase de vulnerabilidad documentada en Neodyme Solana security research"
  },
  {
    "id": "program_log_anomaly",
    "chain": "solana",
    "category": "cpi",
    "subcategory": "logging",
    "severity_hint": "medium",
    "default_weight": 0.12,
    "description": "El programa emitió logs inesperados: mensajes de error que normalmente no aparecen en ejecución normal, instrucciones de programa que el código verificado no debería producir, o ausencia de logs esperados (indicating silent failure). Logs son el \"debug output\" de Solana.",
    "detection_method": "Parsear Program logs en RPC para programas conocidos. Comparar contra pattern base de logs normales. Cualquier nuevo pattern = investigar.",
    "rpc_method": "getTransaction (con encoding = jsonParsed)"
  },
  {
    "id": "wormhole_message_publish",
    "chain": "solana",
    "category": "bridge",
    "subcategory": "outbound",
    "severity_hint": "medium",
    "default_weight": 0.14,
    "description": "Un mensaje fue publicado al Wormhole core bridge en Solana para envío cross-chain. Por sí solo es operación normal. En combinación con vault_withdrawal_without_user, lamport_drain, o cantidades anómalas, indica extracción post-exploit.",
    "detection_method": "Instrucción PostMessage en Wormhole Core Bridge. Monitorear amounts y destino chain_id.",
    "false_positive": "Usuarios bridgeando fondos legítimamente.",
    "program_id": "worm2ZoG2kUd4vFXhvjh93UUH596ayRfgQ2MgjNMTth",
    "instruction": "PostMessage"
  },
  {
    "id": "wormhole_guardian_set_change",
    "chain": "solana",
    "category": "bridge",
    "subcategory": "authority",
    "severity_hint": "critical",
    "default_weight": 0.28,
    "description": "El guardian set de Wormhole fue actualizado — el conjunto de validadores que firman los VAAs (Verified Action Approvals) cambió. Los guardians son la raíz de confianza del bridge. Cualquier cambio no anunciado podría permitir generar VAAs fraudulentos, como ocurrió en el exploit de Wormhole donde se validó un VAA falso por $320M.",
    "detection_method": "Instrucción UpgradeGuardianSet en Wormhole Core Bridge.",
    "false_positive": "Rotaciones planificadas del guardian set anunciadas con antelación.",
    "incident_ref": "Wormhole Feb 2022 ($320M) — VAA falso aceptado por validación incorrecta",
    "program_id": "worm2ZoG2kUd4vFXhvjh93UUH596ayRfgQ2MgjNMTth",
    "instruction": "UpgradeGuardianSet"
  },
  {
    "id": "wormhole_vaa_anomaly",
    "chain": "solana",
    "category": "bridge",
    "subcategory": "validation",
    "severity_hint": "critical",
    "default_weight": 0.26,
    "description": "Un VAA (Verified Action Approval) fue procesado en Wormhole con signatures insuficientes, timestamp anómalo, o payload de tamaño inusual. El exploit de Wormhole Feb 2022 procesó un VAA con guardians inexistentes por un bug de validación.",
    "detection_method": "Parsear instrucciones PostVAA y VerifySignatures en Wormhole. Validar que signatures_count >= quorum y que guardian_indices sean válidos para el guardian_set activo.",
    "incident_ref": "Wormhole Feb 2022 ($320M) — verify_signatures bypasseado",
    "program_id": "worm2ZoG2kUd4vFXhvjh93UUH596ayRfgQ2MgjNMTth"
  },
  {
    "id": "bridge_large_outbound",
    "chain": "solana",
    "category": "bridge",
    "subcategory": "flow",
    "severity_hint": "high",
    "default_weight": 0.2,
    "description": "Una única transacción bridge saliente supera $500K USD equivalente, o el volumen acumulado de un wallet en bridges excede $1M en 1 hora. En contexto post-anomalía (vault_withdrawal, lamport_drain, etc.) indica fase de extracción del exploit.",
    "detection_method": "Monitorear amounts en PostMessage de Wormhole y equivalentes en otros bridges. Cruzar con precios de oracle para USD equivalente."
  },
  {
    "id": "governance_proposal_created",
    "chain": "solana",
    "category": "governance",
    "subcategory": "proposal",
    "severity_hint": "low",
    "default_weight": 0.08,
    "description": "Nueva propuesta creada en SPL Governance / Realms. Por sí sola no es señal de riesgo, pero en combinación con otras señales puede indicar intento de governance takeover — propuesta maliciosa que de aprobarse daría control del protocolo al atacante.",
    "detection_method": "Instrucción CreateProposal en SPL Governance program.",
    "program_id": "GovER5Lthms3bLBqWub97yVrMmEogzX7xNjdXpPPCVZw"
  },
  {
    "id": "governance_vote_concentration",
    "chain": "solana",
    "category": "governance",
    "subcategory": "voting",
    "severity_hint": "high",
    "default_weight": 0.18,
    "description": "Una sola wallet o grupo de wallets relacionadas acumula >33% del voting power total en una DAO de SPL Governance. Con 33% puede bloquear cualquier propuesta. Con >50% tiene control total. La concentración puede ser resultado de compra masiva de governance tokens previo a una propuesta maliciosa.",
    "detection_method": "Monitorear balance de governance tokens vs total supply para wallets que participan en votes. Alertar si concentración > 33% en single entity."
  },
  {
    "id": "timelock_bypass_solana",
    "chain": "solana",
    "category": "governance",
    "subcategory": "execution",
    "severity_hint": "critical",
    "default_weight": 0.25,
    "description": "Una instrucción de governance fue ejecutada antes de que su timelock expire, o un mecanismo de ejecución directa fue usado en lugar del proceso normal de propuesta+votación+timelock. Bypasear timelock es uno de los vectores más directos de governance attack.",
    "detection_method": "Comparar execute_at timestamp en InstructionData de governance contra slot actual. Alertar si ejecución ocurre antes de hold_up_time."
  },
  {
    "id": "compute_unit_exhaustion",
    "chain": "solana",
    "category": "behavioral",
    "subcategory": "resource",
    "severity_hint": "medium",
    "default_weight": 0.12,
    "description": "Una transacción consumió el 100% de los compute units asignados y fue procesada de todas formas (o fue abortada por CU limit). Puede indicar un loop inesperado, operación de complejidad no prevista, o intento de griefing via transacciones que maximizan CU para desplazar otras.",
    "detection_method": "Monitorear compute_units_consumed vs compute_units_requested en transaction metadata. Alertar para programas DeFi con ratio > 95%.",
    "rpc_method": "getTransaction"
  },
  {
    "id": "priority_fee_anomaly",
    "chain": "solana",
    "category": "behavioral",
    "subcategory": "network",
    "severity_hint": "medium",
    "default_weight": 0.12,
    "description": "Una wallet está pagando priority fees >10x la media del slot actual. Puede indicar intento de garantizar inclusión en un slot específico para front-running, sandwich attack, o ejecución de instrucción sensible al timing antes de otros participantes.",
    "detection_method": "Comparar computeUnitPrice de transacciones en target pool contra mediana del slot. Alertar si ratio > 10x."
  },
  {
    "id": "transaction_simulation_failure_spike",
    "chain": "solana",
    "category": "behavioral",
    "subcategory": "probing",
    "severity_hint": "medium",
    "default_weight": 0.14,
    "description": "Alto volumen de transacciones fallidas (error en simulation) desde una misma wallet o IP. Puede indicar probing automatizado del estado del protocolo para encontrar condiciones explotables — atacantes suelen hacer miles de simulaciones para encontrar el momento exacto.",
    "detection_method": "Monitorear via getLogs o webhook errores de simulación frecuentes hacia programas específicos desde wallets en watchlist.",
    "rpc_method": "simulateTransaction"
  },
  {
    "id": "slot_skip_anomaly",
    "chain": "solana",
    "category": "behavioral",
    "subcategory": "network",
    "severity_hint": "low",
    "default_weight": 0.08,
    "description": "Tasa de slot skip del leader actual está >2x la media de la red. Puede indicar degradación de red, ataque de censura, o leader malicioso descartando transacciones selectivamente.",
    "detection_method": "Monitorear slot skip rate via performance samples API.",
    "rpc_method": "getRecentPerformanceSamples"
  },
  {
    "id": "wallet_first_interaction",
    "chain": "solana",
    "category": "behavioral",
    "subcategory": "identity",
    "severity_hint": "low",
    "default_weight": 0.06,
    "description": "Wallet sin historial previo en Solana que interactúa con un protocolo DeFi de alto valor o protocolo bridge. Wallets nuevas usadas en ataques como primeras víctimas (para warm-up), relays, o como ejecutores desechables.",
    "detection_method": "Verificar age de wallet (slots desde primera tx) y número de transacciones históricas. Alertar en wallets < 24h con interacciones en protocolos de TVL > $10M.",
    "false_positive": "Wallets nuevas de usuarios legítimos."
  },
  {
    "id": "associated_token_account_mass_creation",
    "chain": "solana",
    "category": "behavioral",
    "subcategory": "probing",
    "severity_hint": "medium",
    "default_weight": 0.14,
    "description": "Una wallet creó >20 Associated Token Accounts en < 10 minutos. Puede indicar preparación para dust attacks, wash trading, fan-out distribution posterior a exploit, o setup de infraestructura para operaciones de alta frecuencia sospechosas.",
    "detection_method": "Instrucción CreateAssociatedTokenAccount en ATA Program. Monitorear volumen por wallet en ventana de tiempo.",
    "program_id": "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJe8bGh"
  },
  {
    "id": "address_lookup_table_anomaly",
    "chain": "solana",
    "category": "behavioral",
    "subcategory": "optimization",
    "severity_hint": "medium",
    "default_weight": 0.14,
    "description": "Una Address Lookup Table (ALT) fue creada y usada para compactar una transacción con un número inusualmente alto de accounts (>20). Puede indicar transacciones multi-step que intentan incluir muchas acciones en una sola tx para atomicidad — patrón común en exploits que necesitan múltiples pasos atómicos.",
    "detection_method": "Versioned transactions que usan ALT con >20 unique accounts. Monitorear via getParsedTransaction para versioned tx.",
    "program_id": "AddressLookupTab1e1111111111111111111111111"
  }
];
