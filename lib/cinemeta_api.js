import axios from 'axios';

const CINEMETA_URL = 'https://v3-cinemeta.strem.io';
const DEFAULT_TIMEOUT = 60000;

function getCinemetaMetadata(imdbId) {
  return _getMetadata(imdbId, 'series')
      .catch(() => _getMetadata(imdbId, 'movie'))
      .catch(error => {
        console.warn(`failed cinemeta query ${imdbId} due: ${error}`);
        return { id: imdbId, imdb_id: imdbId };
      });
}

function _getMetadata(imdbId, type) {
  return _getCinemetaMetadata(imdbId, type);
}

function _getCinemetaMetadata(imdbId, type) {
  return _getAddonMetadata(CINEMETA_URL, imdbId, type)
      .then(meta => {
          if (meta.type === 'movie' && !meta.imdb_id) {
              return Promise.reject("Incorrect metadata");
          }
          return Promise.resolve(meta)
      });
}

function _getAddonMetadata(baseUrl, metaId, type, retry = 3) {
  return axios.get(`${baseUrl}/meta/${type}/${metaId}.json`, { timeout: DEFAULT_TIMEOUT })
      .then(response => {
        if (response?.data?.meta?.imdb_id) {
          return response.data.meta;
        } else {
          throw new Error('No search results');
        }
      })
      .catch(error => {
          if (retry > 0) {
              return _getAddonMetadata(baseUrl, metaId, type, retry - 1);
          }
          throw error;
      })
}

export { getCinemetaMetadata };
