/* Skalle simplified — App entry, mounts design canvas */

function SimplifiedApp() {
  return (
    <DesignCanvas>
      <DCSection
        id="map"
        title="Architecture · Avant / Après"
        subtitle="Le verdict en un coup d'œil — 30 modules deviennent 8 sections."
      >
        <DCArtboard id="arch" label="Carte de refonte" width={1280} height={820}>
          <PageArchitecture />
        </DCArtboard>
      </DCSection>

      <DCSection
        id="cmo"
        title="CMO · Marketing OS"
        subtitle="3 verbes : Créer (Studio), Espionner (Spy), Mesurer (Insights). Le dashboard reste tel quel."
      >
        <DCArtboard id="studio" label="Studio — tout créer" width={1280} height={820}>
          <PageStudio />
        </DCArtboard>
        <DCArtboard id="spy" label="Spy — toute la veille" width={1280} height={820}>
          <PageSpy />
        </DCArtboard>
        <DCArtboard id="ads" label="Ads — campagnes IA" width={1280} height={820}>
          <PageAds />
        </DCArtboard>
        <DCArtboard id="insights" label="Insights — ce qui marche" width={1280} height={820}>
          <PageInsights />
        </DCArtboard>
      </DCSection>

      <DCSection
        id="cso"
        title="CSO · Sales OS"
        subtitle="3 verbes : Trouver (Hunt), Suivre (Leads), Échanger (Outreach)."
      >
        <DCArtboard id="hunt" label="Hunt — trouver des leads" width={1280} height={820}>
          <PageHunt />
        </DCArtboard>
        <DCArtboard id="leads" label="Leads — votre pipeline" width={1280} height={820}>
          <PageLeads />
        </DCArtboard>
        <DCArtboard id="outreach" label="Outreach — messages & relances" width={1280} height={820}>
          <PageOutreach />
        </DCArtboard>
      </DCSection>
    </DesignCanvas>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<SimplifiedApp />);
