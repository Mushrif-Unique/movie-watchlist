import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { moviesApi } from '../api/moviesApi.js';
import { getApiError } from '../api/client.js';
import { useToast } from '../hooks/useToast.js';
import { MovieForm } from '../components/movies/MovieForm.jsx';
import { LoadingState } from '../components/ui/LoadingState.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';

export function MovieFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [initialData, setInitialData] = useState(null);
  const [loading, setLoading] = useState(isEditMode);
  const [loadError, setLoadError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState([]);

  const fetchMovie = useCallback(async () => {
    if (!isEditMode) return;
    setLoading(true);
    setLoadError(null);
    try {
      const data = await moviesApi.getById(id);
      setInitialData(data);
    } catch (err) {
      setLoadError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [id, isEditMode]);

  useEffect(() => {
    fetchMovie();
  }, [fetchMovie]);

  async function handleSubmit(payload) {
    setIsSubmitting(true);
    setServerErrors([]);
    try {
      if (isEditMode) {
        const updated = await moviesApi.update(id, payload);
        showToast(`Updated "${updated.title}"`, 'success');
        navigate(`/movies/${updated.id}`);
      } else {
        const created = await moviesApi.create(payload);
        showToast(`Added "${created.title}" to your collection`, 'success');
        navigate(`/movies/${created.id}`);
      }
    } catch (err) {
      const apiErr = getApiError(err);
      setServerErrors(apiErr.details || []);
      showToast(apiErr.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  }

  const backTarget = isEditMode ? `/movies/${id}` : '/movies';

  return (
    <section className="space-y-6">
      <div>
        <Link
          to={backTarget}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-text/75 hover:text-text transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {isEditMode ? 'Back to Movie Details' : 'Back to All Movies'}
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-text">
          {isEditMode ? 'Edit Movie' : 'Add Movie'}
        </h1>
        <p className="mt-1 text-sm text-text/75">
          {isEditMode
            ? 'Update details, viewing status, rating, or personal review.'
            : 'Manually add a movie to your personal watchlist or watched log.'}
        </p>
      </div>

      {loading ? (
        <LoadingState label="Loading movie..." />
      ) : loadError ? (
        <ErrorState
          title={loadError.code === 'NOT_FOUND' ? 'Movie not found' : 'Could not load movie'}
          message={loadError.message}
          onRetry={loadError.code === 'NOT_FOUND' ? undefined : fetchMovie}
        />
      ) : (
        <MovieForm
          key={isEditMode ? initialData?.id : 'new'}
          initialData={initialData}
          isSubmitting={isSubmitting}
          serverErrors={serverErrors}
          onSubmit={handleSubmit}
          cancelTo={backTarget}
          submitLabel={isEditMode ? 'Save Changes' : 'Add Movie'}
        />
      )}
    </section>
  );
}
