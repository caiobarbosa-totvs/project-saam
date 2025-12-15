function servicetask23(attempt, message) {
	function beforeStateEntry(sequenceId) {

		var atividade_atual = getValue("WKNumState");

		log.info("========== INTEGRAÇÃO RM ==========");
		log.info("Atividade atual: " + atividade_atual);
		log.info("Sequence ID: " + sequenceId);

		try {

			var xmlMaritimo = criaXMLMaritimo();

			log.info("XML Montado:");
			log.info(xmlMaritimo);

			// Buscar configuração de integração (usuário/senha RM)
			var config = consultaConfigIntegracao();

			var usuario = config.usuarioRM;
			var senha = config.senhaRM;

			// Nome do servidor RM em Fluig (já deve estar configurado)
			var dataservername = "RMSPRJ4228096Server";

			// Contexto para RM (sistema, usuário, coligada)
			var contexto = "CODSISTEMA=F;CODUSUARIO=MESTRE;CODCOLIGADA="
					+ hAPI.getCardValue("cd_coligada");

			log.info("Servidor RM: " + dataservername);
			log.info("Contexto: " + contexto);

			// Enviar XML para RM
			var resultado = enviaXMLParaRM(dataservername, contexto, usuario,
					senha, xmlMaritimo);

			log.info("Resultado da integração:");
			log.info(resultado);

			// Verificar se teve sucesso
			if (resultado && resultado.indexOf("ERROR") == -1) {
				log.info("✅ INTEGRAÇÃO COM RM: SUCESSO!");

				// Opcional: salvar número de movimento retornado
				// var idmov = resultado.split(";");
				// hAPI.setCardValue("numero_movimento_rm", idmov);

				return true;

			} else {
				log.error("❌ INTEGRAÇÃO COM RM: FALHOU!");
				log.error("Erro: " + resultado);

				// Salvar erro em campo para visualizar
				hAPI.setCardValue("erro_integracao_rm", resultado);

				throw new Error("Erro ao integrar com RM: " + resultado);
			}

		} catch (e) {
			log.error("❌ ERRO CRÍTICO NA INTEGRAÇÃO:");
			log.error(e.toString());

			hAPI.setCardValue("erro_integracao_rm", e.toString());

			throw new Error("Erro ao executar integração com RM: "
					+ e.toString());
		}
	}

	function criaXMLMaritimo() {

		var processId = getValue("WKNumProces");

		// Tag raiz do XML
		var fieldsXml = "<ZMDHISTAPROVACAO>";
		fieldsXml += "<IDINTERLIGA>" + processId + "</IDINTERLIGA>";
		fieldsXml += "<CODCOLIGADA>" + hAPI.getCardValue("cd_coligada")
				+ "</CODCOLIGADA>";
		fieldsXml += "<DTAPROV>" + dataAtualFormatada() + "</DTAPROV>";
		fieldsXml += "<STATUS>APROVADO</STATUS>";
		fieldsXml += "<PROCESSO>Controle de Horas Extras/Dias de Evento - Marítimo</PROCESSO>";
		fieldsXml += "<NOMCOLABORADOR>"
				+ escapaXML(hAPI.getCardValue("nm_colaborador"))
				+ "</NOMCOLABORADOR>";

		fieldsXml += "<CODCHAPA>" + hAPI.getCardValue("cd_chapa")
				+ "</CODCHAPA>";
		fieldsXml += "<DTEVENTO>" + hAPI.getCardValue("dt_evento")
				+ "</DTEVENTO>";
		fieldsXml += "<NOMEEVENTO>" + escapaXML(hAPI.getCardValue("nm_evento"))
				+ "</NOMEEVENTO>";

		var vlDias = hAPI.getCardValue("vl_dias_evento");
		var vlHoras = hAPI.getCardValue("vl_hr_evento");

		if (vlDias && vlDias != "") {
			fieldsXml += "<QTDDIAS>" + vlDias + "</QTDDIAS>";
		}

		if (vlHoras && vlHoras != "") {
			fieldsXml += "<VLHORASEXTRAS>" + vlHoras + "</VLHORASEXTRAS>";
		}

		fieldsXml += "<NOMREBOCADOR>"
				+ escapaXML(hAPI.getCardValue("nm_rebocador"))
				+ "</NOMREBOCADOR>";

		var observacao = hAPI.getCardValue("obs_CEO")
				|| hAPI.getCardValue("obs_RH")
				|| hAPI.getCardValue("obs_evento") || "";

		fieldsXml += "<JUSTIFICATIVA>" + escapaXML(observacao)
				+ "</JUSTIFICATIVA>";
		fieldsXml += "<DECISAO_OPERADOR>"
				+ hAPI.getCardValue("rad_decisao_operador")
				+ "</DECISAO_OPERADOR>";

		fieldsXml += "<DECISAO_GESTOR>"
				+ hAPI.getCardValue("rad_decisao_gestor") + "</DECISAO_GESTOR>";

		fieldsXml += "<DECISAO_RH>" + hAPI.getCardValue("rad_decisao_RH")
				+ "</DECISAO_RH>";

		fieldsXml += "<DECISAO_CEO>" + hAPI.getCardValue("rad_decisao_CEO")
				+ "</DECISAO_CEO>";

		// Fechar tag raiz
		fieldsXml += "</ZMDHISTAPROVACAO>";

		return fieldsXml;
	}

	function consultaConfigIntegracao() {

		log.info("Consultando configuração de integração...");

		try {
			// Buscar dataset com credenciais RM
			// Esse dataset deve existir em seu projeto
			var dataset = DatasetFactory.getDataset("ds_configIntegracao",
					null, null, null);

			if (dataset && dataset.rowsCount > 0) {

				return {
					usuarioRM : dataset.getValue(0, "usuarioRM"),
					senhaRM : dataset.getValue(0, "senhaRM")
				};

			} else {
				throw new Error(
						"Dataset ds_configIntegracao não encontrado ou vazio");
			}

		} catch (e) {
			log.error("Erro ao consultar configuração: " + e.toString());
			throw e;
		}
	}

	function enviaXMLParaRM(dataservername, contexto, usuario, senha,
			xmlMaritimo) {

		log.info("Iniciando envio para RM...");
		log.info("DataService: " + dataservername);

		try {

			var resultado = dcSaveRecord(dataservername, // Nome do servidor
															// RM em Fluig
			contexto, // Contexto da integração
			usuario, // Usuário RM
			senha, // Senha RM
			xmlMaritimo // XML com dados
			);

			log.info("Resposta do RM: " + resultado);

			return resultado;

		} catch (e) {
			log.error("Erro ao chamar dcSaveRecord: " + e.toString());
			throw e;
		}
	}

	/**
	 * Formatar data atual: DD/MM/YYYY
	 */
	function dataAtualFormatada() {
		var today = new Date();
		var dd = today.getDate();
		var mm = today.getMonth() + 1;
		var yyyy = today.getFullYear();

		if (dd < 10)
			dd = '0' + dd;
		if (mm < 10)
			mm = '0' + mm;

		return dd + "/" + mm + "/" + yyyy;
	}

	function escapaXML(texto) {
		if (!texto)
			return "";

		return texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g,
				"&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
	}

	function log(mensagem) {

	}

}