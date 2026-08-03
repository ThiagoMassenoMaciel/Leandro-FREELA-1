import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";

import "./link_social_midias.css";

const ModalFormContatoEnviado = ({
  onClose,
  mensage,
  zIndex,
  url_link,
  name_link,
}) => {
  return (
    <div
      className="fixed inset-0 z-[51] flex items-center justify-center bg-black/50 backdrop-blur-sm" // Overlay semi-transparente com blur
      /*   style={{
        zIndex: `${Number(51 + zIndex)}`,
      }} */
      onClick={onClose} // Fecha ao clicar fora
    >
      <div
        className="relative m-4 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg bg-white p-6 shadow-2xl" // Container centrado, scroll se grande
        onClick={(e) => e.stopPropagation()} // Evita fechar ao clicar dentro
      >
        {/* Botão de fechar */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-black"
        >
          <FontAwesomeIcon icon={faXmark} size="2x" />
        </button>

        {/* Título opcional */}
        <h2 className="mb-6 text-center text-2xl font-bold text-gray-800">
          {/*Responda este Formulário de Contato Jurídico,*/}
          Formulário de Contato
        </h2>
        <div id="links_social_midias">
          {console.log("\n\n\n--------\n\n\n--->", url_link)}
          {url_link.map((data, index) => {
            return (
              <a
                href={url_link[index]}
                target="_blank"
                rel="noopener noreferrer"
                key={`${index}`}
                className="link_social_midias"
              >
                {name_link[index]}
              </a>
            );
          })}
        </div>
        <p className="m-4">
          <b>{mensage}</b>
        </p>
      </div>
    </div>
  );
};

export default ModalFormContatoEnviado;
