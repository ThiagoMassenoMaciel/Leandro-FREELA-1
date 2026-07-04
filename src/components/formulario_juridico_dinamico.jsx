import { useState } from "react";

const areas = [
  "Direito Trabalhista",
  "Direito de Família",
  "Direito Previdenciário",
  "Direito Criminal",
  "Direito Tributário",
  "Consultas Contratuais / Revisão de Contratos",
  "Conciliação ou Mediação",
];

const FormularioJuridico = () => {
  const [areaSelecionada, setAreaSelecionada] = useState("");
  const [formData, setFormData] = useState({});

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  const renderPerguntasArea = () => {
    switch (areaSelecionada) {
      case "Direito Trabalhista":
        return (
          <>
            <label className="mt-4 block">
              Você é empregado, empregador ou ex-empregado?
            </label>
            <input
              name="vinculo"
              onChange={handleChange}
              className="w-full border p-2"
            />
            <label className="mt-4 block">
              Qual é/era o seu cargo e tempo de serviço?
            </label>
            <input
              name="cargo_tempo"
              onChange={handleChange}
              className="w-full border p-2"
            />
            <label className="mt-4 block">
              Está com verbas rescisórias em aberto?
            </label>
            <input
              name="verbas"
              onChange={handleChange}
              className="w-full border p-2"
            />
            <label className="mt-4 block">Houve demissão? Como ocorreu?</label>
            <input
              name="demissao"
              onChange={handleChange}
              className="w-full border p-2"
            />
            <label className="mt-4 block">
              Já tentou acordo com a empresa?
            </label>
            <input
              name="acordo_empresa"
              onChange={handleChange}
              className="w-full border p-2"
            />
          </>
        );

      case "Direito de Família":
        return (
          <>
            <label className="mt-4 block">Tipo de situação:</label>
            <select
              name="situacao_familia"
              onChange={handleChange}
              className="w-full border p-2"
            >
              <option value="">Selecione</option>
              <option>Divórcio</option>
              <option>Guarda de filhos</option>
              <option>Pensão alimentícia</option>
              <option>União estável</option>
              <option>Partilha de bens</option>
              <option>Outro</option>
            </select>
            <label className="mt-4 block">
              Existe relacionamento formalizado?
            </label>
            <select
              name="relacionamento_formal"
              onChange={handleChange}
              className="w-full border p-2"
            >
              <option>Sim</option>
              <option>Não</option>
            </select>
            <label className="mt-4 block">Há filhos menores envolvidos?</label>
            <select
              name="filhos_menores"
              onChange={handleChange}
              className="w-full border p-2"
            >
              <option>Sim</option>
              <option>Não</option>
            </select>
            <label className="mt-4 block">Existe acordo entre as partes?</label>
            <select
              name="acordo_partes"
              onChange={handleChange}
              className="w-full border p-2"
            >
              <option>Sim</option>
              <option>Não</option>
            </select>
          </>
        );

      case "Direito Previdenciário":
        return (
          <>
            <label className="mt-4 block">Você já contribuiu com o INSS?</label>
            <select
              name="contribuiu_inss"
              onChange={handleChange}
              className="w-full border p-2"
            >
              <option>Sim</option>
              <option>Não</option>
            </select>
            <label className="mt-4 block">
              Qual benefício está buscando ou teve negado?
            </label>
            <input
              name="beneficio"
              onChange={handleChange}
              className="w-full border p-2"
            />
            <label className="mt-4 block">
              Já entrou com pedido administrativo no INSS?
            </label>
            <select
              name="pedido_inss"
              onChange={handleChange}
              className="w-full border p-2"
            >
              <option>Sim</option>
              <option>Não</option>
            </select>
          </>
        );

      case "Direito Criminal":
        return (
          <>
            <label className="mt-4 block">
              Você está sendo acusado ou é a vítima?
            </label>
            <select
              name="envolvimento"
              onChange={handleChange}
              className="w-full border p-2"
            >
              <option>Acusado</option>
              <option>Vítima</option>
              <option>Testemunha</option>
            </select>
            <label className="mt-4 block">Já há processo em andamento?</label>
            <select
              name="processo_andamento"
              onChange={handleChange}
              className="w-full border p-2"
            >
              <option>Sim</option>
              <option>Não</option>
            </select>
            <label className="mt-4 block">
              Em qual cidade e estado ocorreu o fato?
            </label>
            <input
              name="local_fato"
              onChange={handleChange}
              className="w-full border p-2"
            />
          </>
        );

      case "Direito Tributário":
        return (
          <>
            <label className="mt-4 block">Pessoa Física ou Jurídica?</label>
            <select
              name="tipo_pessoa"
              onChange={handleChange}
              className="w-full border p-2"
            >
              <option>Física</option>
              <option>Jurídica (empresa)</option>
            </select>
            <label className="mt-4 block">
              Qual o tipo de tributo envolvido?
            </label>
            <input
              name="tipo_tributo"
              onChange={handleChange}
              className="w-full border p-2"
            />
            <label className="mt-4 block">Existe débito em aberto?</label>
            <select
              name="debito_aberto"
              onChange={handleChange}
              className="w-full border p-2"
            >
              <option>Sim</option>
              <option>Não</option>
            </select>
          </>
        );

      case "Consultas Contratuais / Revisão de Contratos":
        return (
          <>
            <label className="mt-4 block">Tipo de contrato:</label>
            <input
              name="tipo_contrato"
              onChange={handleChange}
              className="w-full border p-2"
            />
            <label className="mt-4 block">
              Qual o objetivo da revisão ou análise?
            </label>
            <input
              name="objetivo_revisao"
              onChange={handleChange}
              className="w-full border p-2"
            />
          </>
        );

      case "Conciliação ou Mediação":
        return (
          <>
            <label className="mt-4 block">Qual é o conflito em questão?</label>
            <input
              name="descricao_conflito"
              onChange={handleChange}
              className="w-full border p-2"
            />
            <label className="mt-4 block">
              A outra parte está disposta ao diálogo?
            </label>
            <select
              name="disposicao_dialogo"
              onChange={handleChange}
              className="w-full border p-2"
            >
              <option>Sim</option>
              <option>Não</option>
              <option>Não sei</option>
            </select>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="mx-auto max-w-2xl p-4">
      <h1 className="mb-4 text-xl font-bold">
        Formulário de Atendimento Jurídico
      </h1>

      {/* Tópico 4 - Preferência de Atendimento */}
      <label className="block">
        Escolha o melhor horário para entrar em contato comigo:
      </label>
      <select
        name="horario"
        onChange={handleChange}
        className="mb-2 w-full border p-2"
      >
        <option>Manhã</option>
        <option>Tarde</option>
        <option>Noite</option>
      </select>

      <label className="block">Qual a urgência do seu caso:</label>
      <select
        name="urgencia"
        onChange={handleChange}
        className="mb-2 w-full border p-2"
      >
        <option>Alta</option>
        <option>Média</option>
        <option>Baixa</option>
      </select>

      <label className="block">
        Deseja atendimento em quanto tempo? ex: daqui à 3 dias ou até 2 semanas
      </label>
      <input
        name="tempo_atendimento"
        onChange={handleChange}
        className="mb-4 w-full border p-2"
      />

      {/* Tópico 2 - Situação Jurídica */}
      <label className="block font-semibold">
        Motivo principal do contato:
      </label>
      <select
        name="area"
        value={areaSelecionada}
        onChange={(e) => setAreaSelecionada(e.target.value)}
        className="mb-4 w-full border p-2"
      >
        <option value="">
          Selecione qual é a área jurídica que esta relacionada ao seu caso :
        </option>
        {areas.map((area) => (
          <option key={area}>{area}</option>
        ))}
      </select>

      {/* Tópico 3 - Perguntas Dinâmicas */}
      {renderPerguntasArea()}

      {/* As demais seções virão na próxima parte... */}
    </div>
  );
};

export default FormularioJuridico;
