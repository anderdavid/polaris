import "./linksPage.css";

export const LinksPage = ({ currently, linkConfluence, jiraLink }) => {
  return (
    <>
      <div
        className="lp-container"
        style={{
          marginLeft: `${currently === 5 ? "0" : currently > 5 ? "-100%" : "100%"}`,
        }}
      >
        <div className="links-container">
          <a href={linkConfluence}>{linkConfluence}</a>
          <a href={jiraLink}>{jiraLink}</a>
        </div>
      </div>
    </>
  );
};
