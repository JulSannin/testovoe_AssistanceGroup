import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';

const contactListLocationState = { fromContactsList: true } as const;

function openedFromContactsList(state: unknown) {
  return typeof state === 'object' && state !== null
    && 'fromContactsList' in state && state.fromContactsList === true;
}

function parseContactId(value: string) {
  const id = Number(value);
  return /^\d+$/.test(value) && Number.isSafeInteger(id) && id > 0 ? id : null;
}

export function useContactNavigation() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedId = searchParams.get('id');
  const contactId = requestedId === null ? null : parseContactId(requestedId);
  const opening = useRef<number | null>(null);
  const closing = useRef(false);

  useLayoutEffect(() => {
    opening.current = null;
    closing.current = false;
  }, [location.key, requestedId]);

  function getContactUrl(id: number) {
    const params = new URLSearchParams(searchParams);
    params.set('id', String(id));
    return `${location.pathname}?${params}${location.hash}`;
  }

  function openContact(id: number) {
    if (id === contactId || id === opening.current) return;
    opening.current = id;
    void navigate(getContactUrl(id), { state: contactListLocationState });
  }

  function closeContact() {
    if (closing.current) return;
    closing.current = true;
    if (openedFromContactsList(location.state)) {
      void navigate(-1);
      return;
    }

    const params = new URLSearchParams(searchParams);
    params.delete('id');
    void navigate({ pathname: location.pathname, search: params.toString(), hash: location.hash }, { replace: true });
  }

  return {
    locationKey: location.key,
    isContactOpen: requestedId !== null,
    contactId,
    getContactUrl,
    openContact,
    closeContact,
  };
}
