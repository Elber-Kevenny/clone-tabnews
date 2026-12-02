import useSWR from "swr";

async function fetcher(key) {
  try {
    const response = await fetch(key);
    if (!response.ok) {
      throw new Error("Erro no fecth");
    }
    return response.json();
  } catch (e) {
    console.error("Error ao chamar fecth", e.message);
  }
}

// useEffect(async () => {}, []);

export default function Status() {
  return (
    <>
      <h1>Status</h1>
      <UpdateAt />
      <DatabaseInfo />
    </>
  );
}

function UpdateAt() {
  const { data, isLoading } = useSWR("/api/v1/status", fetcher, {
    refreshInterval: 2000,
  });

  let updatedAtText = "Carregando...";
  console.log(data);

  if (!isLoading && data) {
    updatedAtText = new Date(data.updated_at).toLocaleString("pt-BR");
  }

  return (
    <>
      <div>{`Última atualização: ${updatedAtText}`}</div>
    </>
  );
}

function DatabaseInfo() {
  const { data, isLoading } = useSWR("/api/v1/status", fetcher, {
    refreshInterval: 2000,
  });

  let maxConections = "Carregando...";
  let conectionsOpenned = "Carregando...";
  let versionDatabase = "Carregando...";
  if (!isLoading && data) {
    maxConections = data.dependencies.database.max_conections;
    conectionsOpenned = data.dependencies.database.opened_connections;
    versionDatabase = data.dependencies.database.version;
  }

  return (
    <>
      <p>{`O número máximo de conexões suportadas: ${maxConections}`}</p>
      <p>{`Conexões abertas: ${conectionsOpenned}`}</p>
      <p>{`Versão do banco de dados: ${versionDatabase}`}</p>
    </>
  );
}
