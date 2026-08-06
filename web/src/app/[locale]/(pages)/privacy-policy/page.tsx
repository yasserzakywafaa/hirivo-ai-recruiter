import { Box, Container, Link, Typography } from "@mui/material";
import { Metadata, ResolvingMetadata } from "next";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import { getTranslations } from "next-intl/server";
import routes from "@/src/lib/application/routes";

type tParams = Promise<{ locale: LocaleCodeEnum }>;

export const generateMetadata = async (
  { params }: { params: tParams },
  parent: ResolvingMetadata
): Promise<Metadata> => {
  const storedParams = await params;
  const { locale } = storedParams;
  const t = await getTranslations();
  const siteName = t("APP_NAME");
  const title = t("PAGES.PRIVACY_POLICY.META_DATA.TITLE");
  const description = t("PAGES.PRIVACY_POLICY.META_DATA.DESCRIPTION");
  const keywords = t("PAGES.PRIVACY_POLICY.META_DATA.KEYWORDS");
  const url = `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.privacyPolicy}`;
  const images = [
    {
      url: `${APP_CONSTANTS.MAIN_URL}/images/hirivo_og.svg`,
      width: 921,
      height: 219,
    },
  ];
  return {
    title,
    description,
    keywords,
    openGraph: {
      title,
      description,
      url,
      type: "website",
      locale: locale,
      siteName,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images,
    },
    alternates: {
      canonical: url,
      languages: {
        [LocaleCodeEnum.ENGLISH]: `${APP_CONSTANTS.MAIN_URL}/en${routes.privacyPolicy}`,
        [LocaleCodeEnum.GERMAN]: `${APP_CONSTANTS.MAIN_URL}/de${routes.privacyPolicy}`,
        [LocaleCodeEnum.ARABIC]: `${APP_CONSTANTS.MAIN_URL}/ar${routes.privacyPolicy}`,
      },
    },
    robots: {
      index: true,
      follow: true,
    },
  };
};

const PrivacyPage = async ({ params }: { params: tParams }) => {
  const storedParams = await params;
  const { locale } = storedParams;
  const t = await getTranslations({ locale });

  // Generate WebPage structured data
  const webPageStructuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: t("PAGES.PRIVACY_POLICY.META_DATA.TITLE"),
    description: t("PAGES.PRIVACY_POLICY.META_DATA.DESCRIPTION"),
    url: `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.privacyPolicy}`,
    about: {
      "@type": "Thing",
      name: "Privacy Policy",
      description: t("PAGES.PRIVACY_POLICY.META_DATA.DESCRIPTION"),
    },
    publisher: {
      "@type": "Organization",
      name: t("APP_NAME"),
      url: APP_CONSTANTS.MAIN_URL,
      logo: `${APP_CONSTANTS.MAIN_URL}/images/hirivo_og.svg`,
    },
    inLanguage: locale,
    isPartOf: {
      "@type": "WebSite",
      name: t("APP_NAME"),
      url: APP_CONSTANTS.MAIN_URL,
    },
  };

  if (locale === LocaleCodeEnum.GERMAN) {
    return (
      <>
        {/* WebPage Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(webPageStructuredData),
          }}
        />
        <Container sx={{ pt: 4, pb: 8 }}>
          <Typography
            variant="h3"
            component="h1"
            color="primary"
            gutterBottom
            display={{ xs: "none", md: "block" }}
          >
            Datenschutzrichtlinie
          </Typography>
          <Typography
            variant="h5"
            component="h1"
            color="primary"
            gutterBottom
            display={{ xs: "block", md: "none" }}
          >
            Datenschutzrichtlinie
          </Typography>

          <Box sx={{ my: 4 }}>
            <Typography variant="h6" component="h2" gutterBottom>
              Verantwortlicher iSd Datenschutzgesetze ist Hirivo
            </Typography>
            <Typography variant="body1" pl={3}>              <Link href="mailto:hello@hirivo.com">
                hello@hirivo.com
              </Link>
            </Typography>
          </Box>

          <Box sx={{ my: 4 }}>
            <Typography variant="h6" component="h2" gutterBottom>
              Bei allen Fragen rund um das Thema Datenschutz stehen wir Ihnen
              jederzeit gerne zur Verfügung.
            </Typography>
          </Box>

          <Box sx={{ my: 6 }}>
            <Typography variant="h6" component="h2" gutterBottom>
              1- Erhebung und Speicherung personenbezogener Daten sowie Art und
              Zweck von deren Verwendung
            </Typography>
            <Typography variant="body1" paragraph>
              Beim Aufrufen unserer Websiten sowie möglichen Kontaktaufnahmen
              werden durch den auf Ihrem Endgerät zum Einsatz kommenden Browser
              automatisch Informationen an den Server unserer Website gesendet.
              Diese Informationen werden temporär in einem sog. Logfile
              gespeichert. Folgende Informationen werden dabei ohne Ihr Zutun
              erfasst und bis zur automatisierten Löschung gespeichert:
            </Typography>
            <Box component="ul" sx={{ pl: 4, listStyle: "disc" }}>
              <Box component="li" sx={{ mb: 1 }}>
                IP-Adresse des anfragenden Rechners
              </Box>
              <Box component="li" sx={{ mb: 1 }}>
                Datum und Uhrzeit des Zugriffs
              </Box>
              <Box component="li" sx={{ mb: 1 }}>
                Name und URL der abgerufenen Datei
              </Box>
              <Box component="li" sx={{ mb: 1 }}>
                Website, von der aus der Zugriff erfolgt (Referrer-URL)
              </Box>
              <Box component="li" sx={{ mb: 1 }}>
                verwendeter Browser und ggf. das Betriebssystem Ihres Rechners
                sowie der Name Ihres Access-Providers
              </Box>
            </Box>
            <Typography variant="body1" paragraph sx={{ mt: 2 }}>
              Die genannten Daten werden durch uns zu folgenden Zwecken
              verarbeitet:
            </Typography>
            <Box component="ul" sx={{ pl: 4, listStyle: "disc" }}>
              <Box component="li" sx={{ mb: 1 }}>
                Gewährleistung eines reibungslosen Verbindungsaufbaus der
                Website
              </Box>
              <Box component="li" sx={{ mb: 1 }}>
                Gewährleistung einer komfortablen Nutzung unserer Website
              </Box>
              <Box component="li" sx={{ mb: 1 }}>
                Auswertung der Systemsicherheit und -stabilität
              </Box>
              <Box component="li" sx={{ mb: 1 }}>
                zu weiteren administrativen Zwecken
              </Box>
            </Box>
            <Typography variant="body1" paragraph sx={{ mt: 2 }}>
              Die Rechtsgrundlage für die Datenverarbeitung ist Art. 6 Abs. 1 S.
              1 lit. f DSGVO. Unser berechtigtes Interesse folgt aus oben
              aufgelisteten Zwecken zur Datenerhebung. In keinem Fall verwenden
              wir die erhobenen Daten zu dem Zweck, Rückschlüsse auf Ihre Person
              zu ziehen. Darüber hinaus setzen wir keine Analysedienste ein.
            </Typography>
          </Box>

          <Box sx={{ my: 6 }}>
            <Typography variant="h6" component="h2" gutterBottom>
              2- Weitergabe von Daten
            </Typography>
            <Typography variant="body1" paragraph>
              Eine Übermittlung Ihrer persönlichen Daten an Dritte zu anderen
              als den im Folgenden aufgeführten Zwecken findet nicht statt. Wir
              geben Ihre persönlichen Daten nur an Dritte weiter, wenn:
            </Typography>
            <Box component="ul" sx={{ pl: 4, listStyle: "disc" }}>
              <Box component="li" sx={{ mb: 1 }}>
                Sie Ihre nach Art. 6 Abs. 1 S. 1 lit. a DSGVO ausdrückliche
                Einwilligung dazu erteilt haben
              </Box>
              <Box component="li" sx={{ mb: 1 }}>
                die Weitergabe nach Art. 6 Abs. 1 S. 1 lit. f DSGVO zur
                Geltendmachung, Ausübung oder Verteidigung von Rechtsansprüchen
                erforderlich ist und kein Grund zur Annahme besteht, dass Sie
                ein überwiegendes schutzwürdiges Interesse an der
                Nichtweitergabe Ihrer Daten haben
              </Box>
              <Box component="li" sx={{ mb: 1 }}>
                für den Fall, dass für die Weitergabe nach Art. 6 Abs. 1 S. 1
                lit. c DSGVO eine gesetzliche Verpflichtung besteht
              </Box>
              <Box component="li" sx={{ mb: 1 }}>
                dies gesetzlich zulässig und nach Art. 6 Abs. 1 S. 1 lit. b
                DSGVO für die Abwicklung von Vertragsverhältnissen mit Ihnen
                erforderlich ist
              </Box>
            </Box>
          </Box>

          <Box sx={{ my: 6 }}>
            <Typography variant="h6" component="h2" gutterBottom>
              3- Cookies
            </Typography>
            <Typography variant="body1" paragraph>
              Wir setzen auf unserer Seite lediglich sog. „Session“-Cookies ein.
              Hierbei handelt es sich um kleine Dateien, die Ihr Browser
              automatisch erstellt und die auf Ihrem Endgerät (Laptop, Tablet,
              Smartphone o.ä.) gespeichert werden, wenn Sie unsere Seite
              besuchen. Cookies richten auf Ihrem Endgerät keinen Schaden an,
              enthalten keine Viren, Trojaner oder sonstige Schadsoftware. In
              dem Cookie werden Informationen abgelegt, die sich jeweils im
              Zusammenhang mit dem spezifisch eingesetzten Endgerät ergeben.
              Dies bedeutet jedoch nicht, dass wir dadurch unmittelbar Kenntnis
              von Ihrer Identität erhalten. Der Einsatz von Cookies dient
              einerseits dazu, die Nutzung unseres Angebots für Sie angenehmer
              zu gestalten. So setzen diese Session-Cookies ein, um zu erkennen,
              dass Sie einzelne Seiten unserer Website bereits besucht haben.
              Diese werden nach Verlassen unserer Seite automatisch gelöscht.
            </Typography>
            <Typography variant="body1" paragraph>
              Die durch Cookies verarbeiteten Daten sind für die genannten
              Zwecke zur Wahrung unserer berechtigten Interessen sowie der
              Dritter nach Art. 6 Abs. 1 S. 1 lit. f DSGVO erforderlich. Die
              meisten Browser akzeptieren Cookies automatisch. Sie können Ihren
              Browser jedoch so konfigurieren, dass keine Cookies auf Ihrem
              Computer gespeichert werden oder stets ein Hinweis erscheint,
              bevor ein neuer Cookie angelegt wird. Die vollständige
              Deaktivierung von Cookies kann jedoch dazu führen, dass Sie nicht
              alle Funktionen unserer Website nutzen können.
            </Typography>
            <Typography variant="body1" paragraph>
              Wir benutzen Google Ads. Dabei wird von Google Ads ein Cookie auf
              Ihrem Rechner gesetzt, sofern Sie über eine Google-Anzeige auf
              unsere Webseite gelangt sind. Diese Cookies verlieren nach 30
              Tagen ihre Gültigkeit und dienen nicht der persönlichen
              Identifizierung. Besucht der Nutzer bestimmte Seiten der Webseite
              des Ads-Kunden und das Cookie ist noch nicht abgelaufen, können
              Google und der Kunde erkennen, dass der Nutzer auf die Anzeige
              geklickt hat und zu dieser Seite weitergeleitet wurde. Jeder
              Ads-Kunde erhält ein anderes Cookie. Cookies können somit nicht
              über die Webseiten von Ads-Kunden nachverfolgt werden. Die
              mithilfe des Conversion-Cookies eingeholten Informationen dienen
              dazu, Conversion-Statistiken für Ads-Kunden zu erstellen, die sich
              für Conversion-Tracking entschieden haben. Die Ads-Kunden erfahren
              die Gesamtanzahl der Nutzer, die auf ihre Anzeige geklickt haben
              und zu einer mit einem Conversion-Tracking-Tag versehenen Seite
              weitergeleitet wurden. Sie erhalten jedoch keine Informationen,
              mit denen sich Nutzer persönlich identifizieren lassen.
            </Typography>
            <Typography variant="body1" paragraph>
              Wenn Sie nicht an dem Tracking-Verfahren teilnehmen möchten,
              können Sie auch das hierfür erforderliche Setzen eines Cookies
              ablehnen – etwa per Browser-Einstellung, die das automatische
              Setzen von Cookies generell deaktiviert. Sie können Cookies für
              Conversion- Tracking auch deaktivieren, indem Sie Ihren Browser so
              einstellen, dass Cookies von der Domain
              <Typography component="span" variant="body1" fontWeight={600}>
                {" "}
                googleadservices.com
              </Typography>{" "}
              blockiert werden. Googles Datenschutzbelehrung zum Conversion-
              Tracking finden Sie{" "}
              <Link
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
              >
                hier
              </Link>
              .
            </Typography>
          </Box>

          <Box sx={{ my: 6 }}>
            <Typography variant="h6" component="h2" gutterBottom>
              4- Schriftarten
            </Typography>
            <Typography variant="body1" paragraph>
              Auf diesen Internetseiten werden zudem externe Schriften der{" "}
              <Link
                href="https://www.fontfabric.com/fonts/akrobat/"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://www.fontfabric.com/fonts/akrobat/
              </Link>{" "}
              verwendet. Die Einbindung erfolgt – wie die übrigen
              Webseiteninhalte auch – durch einen Serverabruf bei unserem
              deutschen Hosting- Dienstleister. Die Nutzung der Web-Fonts
              erfolgt im Interesse einer einheitlichen und ansprechenden
              Darstellung unserer Online-Angebote. Dies stellt ein berechtigtes
              Interesse im Sinne von Art. 6 Abs. 1 lit. f DSGVO dar.
            </Typography>
          </Box>

          <Box sx={{ my: 6 }}>
            <Typography variant="h6" component="h2" gutterBottom>
              5- Einbindung von Google Maps
            </Typography>
            <Typography variant="body1" paragraph>
              Auf dieser Webseite nutzen wir das Angebot von Google Maps.
              Dadurch können wir interaktive Karten direkt in der Website
              anzeigen und ermöglichen die komfortable Nutzung der
              Karten-Funktion. Die Karte wird jedoch nur angezeigt, wenn Sie
              dazu nach Art. 6 Abs. 1 S. 1 lit. a DSGVO durch das Anklicken der
              Schaltfläche „Karte laden“ ausdrücklich einwilligen.
              <br />
              <br />
              Zu den nach Ihrer Einwilligung von Google (Google Ireland Limited,
              Gordon House, Barrow Street, Dublin 4, Irland, Mutterunternehmen:
              Google LLC, 1600 Amphitheatre Parkway, Mountain View, CA 94043,
              USA) verarbeiteten Daten können vor allem IP-Adressen und
              Standortdaten gehören. Näheres finden Sie unter{" "}
              <Link
                href="https://cloud.google.com/maps-platform"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://cloud.google.com/maps-platform
              </Link>{" "}
              und unter{" "}
              <Link
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://policies.google.com/privacy
              </Link>
              .
            </Typography>
          </Box>

          <Box sx={{ my: 6 }}>
            <Typography variant="h6" component="h2" gutterBottom>
              6- Betroffenenrechte
            </Typography>
            <Typography variant="body1" paragraph>
              Sie haben das Recht:
            </Typography>
            <Box component="ul" sx={{ pl: 4, listStyle: "disc" }}>
              <Box component="li" sx={{ mb: 1 }}>
                gemäß Art. 15 DSGVO Auskunft über Ihre von uns verarbeiteten
                personenbezogenen Daten zu verlangen. Insbesondere können Sie
                Auskunft über die Verarbeitungszwecke, die Kategorie der
                personenbezogenen Daten, die Kategorien von Empfängern,
                gegenüber denen Ihre Daten offengelegt wurden oder werden, die
                geplante Speicherdauer, das Bestehen eines Rechts auf
                Berichtigung, Löschung, Einschränkung der Verarbeitung oder
                Widerspruch, das Bestehen eines Beschwerderechts, die Herkunft
                ihrer Daten, sofern diese nicht bei uns erhoben wurden, sowie
                über das Bestehen einer automatisierten Entscheidungsfindung
                einschließlich Profiling und ggf. aussagekräftigen Informationen
                zu deren Einzelheiten verlangen;
              </Box>
              <Box component="li" sx={{ mb: 1 }}>
                gemäß Art. 16 DSGVO unverzüglich die Berichtigung unrichtiger
                oder die Vervollständigung Ihrer bei uns gespeicherten
                personenbezogenen Daten zu verlangen;
              </Box>
              <Box component="li" sx={{ mb: 1 }}>
                gemäß Art. 17 DSGVO die Löschung Ihrer bei uns gespeicherten
                personenbezogenen Daten zu verlangen, soweit nicht die
                Verarbeitung zur Ausübung des Rechts auf freie Meinungsäußerung
                und Information, zur Erfüllung einer rechtlichen Verpflichtung,
                aus Gründen des öffentlichen Interesses oder zur Geltendmachung,
                Ausübung oder Verteidigung von Rechtsansprüchen erforderlich
                ist;
              </Box>
              <Box component="li" sx={{ mb: 1 }}>
                gemäß Art. 18 DSGVO die Einschränkung der Verarbeitung Ihrer
                personenbezogenen Daten zu verlangen, soweit die Richtigkeit der
                Daten von Ihnen bestritten wird, die Verarbeitung unrechtmäßig
                ist, Sie aber deren Löschung ablehnen und wir die Daten nicht
                mehr benötigen, Sie jedoch diese zur Geltendmachung, Ausübung
                oder Verteidigung von Rechtsansprüchen benötigen oder Sie gemäß
                Art. 21 DSGVO Widerspruch gegen die Verarbeitung eingelegt
                haben;
              </Box>
              <Box component="li" sx={{ mb: 1 }}>
                gemäß Art. 20 DSGVO Ihre personenbezogenen Daten, die Sie uns
                bereitgestellt haben, in einem strukturierten, gängigen und
                maschinenlesebaren Format zu erhalten oder die Übermittlung an
                einen anderen Verantwortlichen zu verlangen;
              </Box>
              <Box component="li" sx={{ mb: 1 }}>
                gemäß Art. 7 Abs. 3 DSGVO Ihre einmal erteilte Einwilligung
                jederzeit gegenüber uns zu widerrufen. Dies hat zur Folge, dass
                wir die Datenverarbeitung, die auf dieser Einwilligung beruhte,
                für die Zukunft nicht mehr fortführen dürfen und gemäß Art. 77
                DSGVO sich bei einer Aufsichtsbehörde zu beschweren. In der
                Regel können Sie sich hierfür an die Aufsichtsbehörde Ihres
                üblichen Aufenthaltsortes oder Arbeitsplatzes wenden.
              </Box>
            </Box>
          </Box>

          <Box sx={{ my: 6 }}>
            <Typography variant="h6" component="h2" gutterBottom>
              7- Widerspruchsrecht
            </Typography>
            <Typography variant="body1" paragraph>
              Sofern Ihre personenbezogenen Daten auf Grundlage von berechtigten
              Interessen gemäß Art. 6 Abs. 1 S. 1 lit. f DSGVO verarbeitet
              werden, haben Sie das Recht, gemäß Art. 21 DSGVO Widerspruch gegen
              die Verarbeitung Ihrer personenbezogenen Daten einzulegen, soweit
              dafür Gründe vorliegen, die sich aus Ihrer besonderen Situation
              ergeben oder sich der Widerspruch gegen Direktwerbung richtet. Im
              letzteren Fall haben Sie ein generelles Widerspruchsrecht, das
              ohne Angabe einer besonderen Situation von uns umgesetzt wird.
              Möchten Sie von Ihrem Widerrufs- oder Widerspruchsrecht Gebrauch
              machen, genügt eine E-Mail an{" "}
              <Link href="mailto:hello@hirivo.com">
                hello@hirivo.com
              </Link>
              .
            </Typography>
          </Box>

          <Box sx={{ my: 6 }}>
            <Typography variant="h6" component="h2" gutterBottom>
              8- Datensicherheit
            </Typography>
            <Typography variant="body1" paragraph>
              Wir verwenden innerhalb des Websiteauftritts das verbreitete SSL-
              Verfahren (Secure Socket Layer) in Verbindung mit der jeweils
              höchsten Verschlüsselungsstufe, die von Ihrem Browser unterstützt
              wird. In der Regel handelt es sich dabei um eine 256 Bit
              Verschlüsselung. Falls Ihr Browser keine 256-Bit Verschlüsselung
              unterstützt, greifen wir stattdessen auf 128-Bit v3 Technologie
              zurück. Ob eine einzelne Seite unseres Internetauftrittes
              verschlüsselt übertragen wird, erkennen Sie an der geschlossenen
              Darstellung des Schüssel- beziehungsweise Schloss-Symbols Ihres
              Browsers.
            </Typography>
            <Typography variant="body1" paragraph>
              Wir bedienen uns im Übrigen geeigneter technischer und
              organisatorischer Sicherheitsmaßnahmen, um Ihre Daten gegen
              zufällige oder vorsätzliche Manipulationen, teilweisen oder
              vollständigen Verlust, Zerstörung oder gegen den unbefugten
              Zugriff Dritter zu schützen. Unsere Sicherheitsmaßnahmen werden
              entsprechend der technologischen Entwicklung fortlaufend
              verbessert.
            </Typography>
          </Box>

          <Box sx={{ my: 6 }}>
            <Typography variant="h6" component="h2" gutterBottom>
              9- Google-Nutzerdaten: Zugriff, Speicherung und Löschung
            </Typography>
            <Typography variant="body1" paragraph>
              Wenn Sie ein Google-Konto mit unserem Dienst verbinden (z. B. zur
              Anmeldung oder für Integrationen), greifen wir auf folgende
              Google-Nutzerdaten zu:
            </Typography>
            <Box component="ul" sx={{ pl: 4, listStyle: "disc" }}>
              <Box component="li" sx={{ mb: 1 }}>
                <strong>Profilinformationen:</strong> Name, E-Mail-Adresse,
                Profilbild
              </Box>
              <Box component="li" sx={{ mb: 1 }}>
                <strong>Authentifizierungsdaten:</strong> Google-Konto-ID,
                OAuth-Zugriffs- und Aktualisierungs-Token
              </Box>
              <Box component="li" sx={{ mb: 1 }}>
                <strong>E-Mail-Integration (falls aktiviert):</strong> Zugriff
                auf E-Mail-Nachrichten, E-Mail-Metadaten (Absender, Empfänger,
                Betreff, Zeitstempel)
              </Box>
              <Box component="li" sx={{ mb: 1 }}>
                <strong>Kalender-Integration (falls aktiviert):</strong>{" "}
                Kalenderereignisse, Verfügbarkeiten, Terminmetadaten
              </Box>
              <Box component="li" sx={{ mb: 1 }}>
                <strong>Drive-Integration (falls aktiviert):</strong> Zugriff
                auf Google Drive-Dateien, die Sie explizit freigeben
              </Box>
            </Box>
            <Typography variant="body1" paragraph>
              Wir verarbeiten nur die Daten, die Sie ausdrücklich freigeben und
              die für die Bereitstellung der von Ihnen angeforderten Funktionen
              erforderlich sind. Wir verwenden diese Daten ausschließlich zur:
            </Typography>
            <Box component="ul" sx={{ pl: 4, listStyle: "disc" }}>
              <Box component="li" sx={{ mb: 1 }}>
                Authentifizierung und sicheren Anmeldung
              </Box>
              <Box component="li" sx={{ mb: 1 }}>
                Bereitstellung der gewählten Google-Integrationen
              </Box>
              <Box component="li" sx={{ mb: 1 }}>
                Verbesserung der Benutzererfahrung
              </Box>
            </Box>
            <Typography variant="body1" paragraph>
              <strong>Aufbewahrung:</strong> Google-Nutzerdaten werden nur so
              lange gespeichert, wie dies zur Erbringung des jeweiligen Dienstes
              erforderlich ist. Zugriffstoken und Aktualisierungs-Token werden
              verschlüsselt gespeichert und gelöscht, sobald Sie die
              Google-Integration trennen oder Ihr Konto löschen.
              Zwischengespeicherte Google-Daten werden innerhalb von 30 Tagen
              nach Trennung oder Kontolöschung gelöscht.
            </Typography>
            <Typography variant="body1" paragraph>
              <strong>Löschung:</strong> Sie können die Google-Integration
              jederzeit über die Kontoeinstellungen trennen oder uns unter{" "}
              <Link href="mailto:hello@hirivo.com">
                hello@hirivo.com
              </Link>{" "}
              kontaktieren; wir löschen die gespeicherten Google-Nutzerdaten
              innerhalb von 30 Tagen. Sie können den Zugriff außerdem in Ihrem
              Google-Konto unter{" "}
              <Link
                href="https://myaccount.google.com/permissions"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://myaccount.google.com/permissions
              </Link>{" "}
              widerrufen; in diesem Fall werden die zugehörigen Token nach
              Erkennung des Widerrufs innerhalb von 24 Stunden gelöscht.
            </Typography>
            <Typography variant="body1" paragraph>
              <strong>Weitergabe:</strong> Wir verkaufen keine
              Google-Nutzerdaten. Eine Weitergabe erfolgt ausschließlich an
              Unterauftragsverarbeiter, die zur Erbringung der jeweiligen
              Funktion erforderlich sind, und stets auf Grundlage geeigneter
              vertraglicher und technischer Schutzmaßnahmen.
            </Typography>
          </Box>
        </Container>
      </>
    );
  }

  return (
    <>
      {/* WebPage Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(webPageStructuredData),
        }}
      />
      <Container sx={{ pt: 4, pb: 8 }}>
        <Typography
          variant="h3"
          component="h1"
          color="primary"
          gutterBottom
          display={{ xs: "none", md: "block" }}
        >
          Privacy Policy
        </Typography>
        <Typography
          variant="h5"
          component="h1"
          color="primary"
          gutterBottom
          display={{ xs: "block", md: "none" }}
        >
          Privacy Policy
        </Typography>

        <Box sx={{ my: 4 }}>
          <Typography variant="h6" component="h2" gutterBottom>
            Verantwortlicher iSd Datenschutzgesetze ist Hirivo
          </Typography>
          <Typography variant="body1" pl={3}>            <Link href="mailto:hello@hirivo.com">
              hello@hirivo.com
            </Link>
          </Typography>
        </Box>

        <Box sx={{ my: 6 }}>
          <Typography variant="h6" component="h2" gutterBottom>
            1- Collection and storage of personal data as well as the type and
            purpose of their use
          </Typography>
          <Typography variant="body1" paragraph>
            When you access our websites and contact us, the browser used on
            your device automatically sends information to our website’s server.
            This information is temporarily stored in a so-called log file. The
            following information is recorded without your intervention and
            stored until it is automatically deleted:
          </Typography>
          <Box component="ul" sx={{ pl: 4, listStyle: "disc" }}>
            <Box component="li" sx={{ mb: 1 }}>
              IP address of the requesting computer
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              Date and time of access
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              Name and URL of the file accessed
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              Website from which access is made (referrer URL)
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              The browser used and, if applicable, the operating system of your
              computer as well as the name of your access provider
            </Box>
          </Box>
          <Typography variant="body1" paragraph sx={{ mt: 2 }}>
            The data mentioned will be processed by us for the following
            purposes:
          </Typography>
          <Box component="ul" sx={{ pl: 4, listStyle: "disc" }}>
            <Box component="li" sx={{ mb: 1 }}>
              Ensuring a smooth connection to the website
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              Ensuring comfortable use of our website
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              Evaluation of system security and stability
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              Other administrative purposes
            </Box>
          </Box>
          <Typography variant="body1" paragraph sx={{ mt: 2 }}>
            The legal basis for data processing is Art. 6 Paragraph 1 S. 1 lit.
            f GDPR. Our legitimate interest follows from the data collection
            purposes listed above. Under no circumstances do we use the data
            collected for the purpose of drawing conclusions about you
            personally. We do not use any analysis services beyond that.
          </Typography>
        </Box>

        <Box sx={{ my: 6 }}>
          <Typography variant="h6" component="h2" gutterBottom>
            2- Passing data
          </Typography>
          <Typography variant="body1" paragraph>
            Your personal data will not be transferred to third parties for
            purposes other than those listed below. We will only pass on your
            personal data to third parties if:
          </Typography>
          <Box component="ul" sx={{ pl: 4, listStyle: "disc" }}>
            <Box component="li" sx={{ mb: 1 }}>
              You have provided your personal data in accordance with Art. 6
              Para. 1 sentence 1 lit. a GDPR
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              There is an overriding legitimate interest in not disclosing your
              data in accordance with Art. 6 Para. 1 sentence 1 lit. f GDPR
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              There is a legal obligation for the disclosure in accordance with
              Art. 6 Para. 1 Sentence 1 lit. c GDPR
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              This is legally permissible and necessary for the processing of
              contractual relationships with you in accordance with Art. 6
              Paragraph 1 Sentence 1 Letter b GDPR
            </Box>
          </Box>
        </Box>

        <Box sx={{ my: 6 }}>
          <Typography variant="h6" component="h2" gutterBottom>
            3- Cookies
          </Typography>
          <Typography variant="body1" paragraph>
            We only use so-called “session” cookies on our site. These are small
            files which your browser creates automatically and stores on your
            device (laptop, tablet, smartphone, etc.) when you visit our site.
            Cookies do not cause any damage to your device and do not contain
            viruses, Trojans or other malware. The cookie stores information
            that arises in connection with the specific end device used.
            However, this does not mean that we receive direct knowledge of your
            identity. These session cookies recognize that you have already
            visited individual pages on our website and are automatically
            deleted after you leave our site.
          </Typography>
          <Typography variant="body1" paragraph>
            The data processed by cookies is necessary for the purposes
            mentioned to protect our legitimate interests and those of third
            parties in accordance with Article 6 Paragraph 1 Sentence 1 Letter f
            of the GDPR. Most browsers accept cookies automatically. However,
            you can configure your browser so that no cookies are stored on your
            computer or a message always appears before a new cookie is created.
            Completely deactivating cookies may mean that you cannot use all
            functions of our website.
          </Typography>
          <Typography variant="body1" paragraph>
            We use Google Ads. Google Ads sets a cookie on your computer if you
            came to our website via a Google ad. These cookies lose their
            validity after 30 days and are not used for personal identification.
            If the user visits certain pages on the Ads customer’s website and
            the cookie has not yet expired, Google and the customer can
            recognize that the user clicked on the ad and was redirected to this
            page. Every Ads customer receives a different cookie. Cookies cannot
            therefore be tracked via the websites of Ads customers. The
            information collected using the conversion cookie is used to create
            conversion statistics for Ads customers who have opted for
            conversion tracking. Ads customers learn the total number of users
            who clicked on their ad and were redirected to a page with a
            conversion tracking tag. However, they do not receive any
            information that can be used to personally identify users.
          </Typography>
          <Typography variant="body1" paragraph>
            If you do not want to take part in the tracking process, you can
            also refuse to set the cookie required for this – for example by
            using a browser setting that prevents the automatic setting of
            cookies. You can also deactivate cookies for conversion tracking by
            setting your browser to block cookies from the domain{" "}
            <Typography component="span" variant="body1" fontWeight={600}>
              googleadservices.com
            </Typography>
            . Google’s data protection policy on conversion tracking can be
            found{" "}
            <Link
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
            >
              here
            </Link>
            .
          </Typography>
        </Box>

        <Box sx={{ my: 6 }}>
          <Typography variant="h6" component="h2" gutterBottom>
            4- Fonts
          </Typography>
          <Typography variant="body1" paragraph>
            External fonts from{" "}
            <Link
              href="https://www.fontfabric.com/fonts/akrobat/"
              target="_blank"
              rel="noopener noreferrer"
            >
              https://www.fontfabric.com/fonts/akrobat/
            </Link>{" "}
            are also used on these websites. The integration takes place – like
            the rest of the website content – through a server request from our
            German hosting service provider. The use of web fonts is in the
            interest of a uniform and appealing presentation of our online
            offerings. This represents a legitimate interest within the meaning
            of Article 6 Paragraph 1 Letter f GDPR.
          </Typography>
        </Box>

        <Box sx={{ my: 6 }}>
          <Typography variant="h6" component="h2" gutterBottom>
            5- Integration of Google Maps
          </Typography>
          <Typography variant="body1" paragraph>
            On this website we use Google Maps. This allows us to display
            interactive maps directly on the website and enables convenient use
            of the map function. However, the map will only be displayed if you
            expressly consent to this by clicking on the “Load map” button in
            accordance with Article 6 Paragraph 1 Sentence 1 Letter a GDPR. The
            processed data may primarily include IP addresses and location data.
            For more information, see{" "}
            <Link
              href="https://cloud.google.com/maps-platform"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google Maps Platform
            </Link>{" "}
            and{" "}
            <Link
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google Privacy Policy
            </Link>
            .
          </Typography>
        </Box>

        <Box sx={{ my: 6 }}>
          <Typography variant="h6" component="h2" gutterBottom>
            6- Rights of those affected
          </Typography>
          <Typography variant="body1" paragraph>
            You have the right:
          </Typography>
          <Box component="ul" sx={{ pl: 4, listStyle: "disc" }}>
            <Box component="li" sx={{ mb: 1 }}>
              According to Art. 15 GDPR to request information about your
              personal data processed by us. In particular, about the purposes
              of processing, the categories of personal data, the categories of
              recipients, the planned storage period, the existence of a right
              to rectification, deletion, restriction of processing or
              objection, the existence of a right to complain, the origin of
              your data, and the existence of automated decision-making
              including profiling.
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              According to Art. 16 GDPR, to request the immediate correction of
              incorrect or completion of your data.
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              According to Art. 17 GDPR, to request the deletion of your
              personal data, unless processing is necessary to exercise the
              right to freedom of expression and information, to fulfill a legal
              obligation, for reasons of public interest or for the assertion,
              exercise or defense of legal claims.
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              According to Art. 18 GDPR, to request the restriction of
              processing if you dispute the accuracy of the data, the processing
              is unlawful and you refuse deletion, we no longer need the data,
              but you need it to assert, exercise or defend legal claims, or you
              have objected to the processing in accordance with Art. 21 GDPR.
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              According to Art. 20 GDPR, to receive your personal data that you
              have provided to us in a structured, common and machine-readable
              format or to request that it be transmitted to another person
              responsible.
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              In accordance with Art. 7 Para. 3 GDPR, to revoke your consent at
              any time. This means that we are no longer allowed to continue the
              data processing based on this consent in the future and you may
              complain to a supervisory authority in accordance with Art. 77
              GDPR.
            </Box>
          </Box>
        </Box>

        <Box sx={{ my: 6 }}>
          <Typography variant="h6" component="h2" gutterBottom>
            7- Right to object
          </Typography>
          <Typography variant="body1" paragraph>
            If your personal data is processed on the basis of legitimate
            interests in accordance with Art. 6 Para. 1 Sentence 1 lit. f GDPR,
            you have the right to object to the processing of your personal data
            at any time for reasons that arise from your particular situation or
            if the objection is directed against direct advertising. In the
            latter case, you have a general right to object, which we will
            implement without specifying a special situation. If you would like
            to exercise your right of withdrawal or objection, simply send an
            email to{" "}
            <Link href="mailto:hello@hirivo.com">
              hello@hirivo.com
            </Link>
            .
          </Typography>
        </Box>

        <Box sx={{ my: 6 }}>
          <Typography variant="h6" component="h2" gutterBottom>
            8- Data Security
          </Typography>
          <Typography variant="body1" paragraph>
            We use the common SSL (Secure Socket Layer) process on our website
            in conjunction with the highest level of encryption supported by
            your browser. This is usually 256-bit encryption. If your browser
            does not support 256-bit encryption, we will use 128-bit v3
            technology instead. You can tell whether an individual page of our
            website is transmitted in encrypted form by the closed display of
            the key or lock symbol in your browser.
          </Typography>
          <Typography variant="body1" paragraph>
            We also use appropriate technical and organizational security
            measures to protect your data against accidental or intentional
            manipulation, loss, destruction or unauthorized access by third
            parties. Our security measures are continuously improved in line
            with technological developments.
          </Typography>
        </Box>
        <Box sx={{ my: 6 }}>
          <Typography variant="h6" component="h2" gutterBottom>
            9- Google user data: access, retention and deletion
          </Typography>
          <Typography variant="body1" paragraph>
            When you connect a Google account to our services (for example for
            sign-in or integrations), we access the following Google user data:
          </Typography>
          <Box component="ul" sx={{ pl: 4, listStyle: "disc" }}>
            <Box component="li" sx={{ mb: 1 }}>
              <strong>Profile information:</strong> Name, email address, profile
              picture
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              <strong>Authentication data:</strong> Google account ID, OAuth
              access and refresh tokens
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              <strong>Email integration (if enabled):</strong> Access to email
              messages, email metadata (sender, recipient, subject, timestamp)
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              <strong>Calendar integration (if enabled):</strong> Calendar
              events, availability, appointment metadata
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              <strong>Drive integration (if enabled):</strong> Access to Google
              Drive files that you explicitly share
            </Box>
          </Box>
          <Typography variant="body1" paragraph>
            We only process data that you explicitly authorize and that is
            necessary to provide the requested functionality. We use this data
            exclusively for:
          </Typography>
          <Box component="ul" sx={{ pl: 4, listStyle: "disc" }}>
            <Box component="li" sx={{ mb: 1 }}>
              Authentication and secure sign-in
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              Provision of selected Google integrations
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              Improvement of user experience
            </Box>
          </Box>
          <Typography variant="body1" paragraph>
            <strong>Retention:</strong> Google user data is retained only for as
            long as necessary to provide the service. Access and refresh tokens
            are stored encrypted at rest and are deleted when you disconnect the
            Google integration or delete your account. Any cached Google user
            data is purged within 30 days of disconnection or account deletion.
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>Deletion:</strong> You can disconnect the Google integration
            at any time via your account settings or by emailing us at{" "}
            <Link href="mailto:hello@hirivo.com">
              hello@hirivo.com
            </Link>
            . We will delete stored Google user data within 30 days. You can
            also revoke our access in your Google Account at{" "}
            <Link
              href="https://myaccount.google.com/permissions"
              target="_blank"
              rel="noopener noreferrer"
            >
              https://myaccount.google.com/permissions
            </Link>
            ; in that case, we delete associated tokens within 24 hours of
            detecting the revocation.
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>Sharing:</strong> We do not sell Google user data. We only
            share it with sub-processors as needed to provide the relevant
            feature and always subject to appropriate contractual and technical
            safeguards.
          </Typography>
        </Box>
      </Container>
    </>
  );
};

export default PrivacyPage;
