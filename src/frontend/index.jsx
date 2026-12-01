import React, { useState } from 'react';
import ForgeReconciler, { Button, Heading, SectionMessage, Stack, Text, Textfield } from '@forge/react';
import { invokeRemote } from '@forge/bridge';
import { cleanCode, describeLinkResult } from './linkResult';

// Forge only lets a Jira site admin open an admin page, and the call below
// carries a Forge Invocation Token that names this site. SchemaBounce checks
// both before it binds the site to the workspace that issued the code.
const App = () => {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const link = async () => {
    setBusy(true);
    setResult(null);
    try {
      const response = await invokeRemote('schemabounce-link', {
        method: 'POST',
        path: '/',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      setResult(describeLinkResult(response));
    } catch {
      setResult({ ok: false, message: 'SchemaBounce could not be reached. Try again in a minute.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Stack space='space.200'>
      <Heading size='medium'>Link this Jira site to SchemaBounce</Heading>
      <Text>
        In SchemaBounce, open Orchestrators, choose the Jira card, pick the answering agent and
        select Create link code. Enter the code here. It works once and for 30 minutes.
      </Text>
      <Textfield
        name='code'
        label='Link code'
        placeholder='SB-XXXX-XXXX-XXXX-XXXX'
        value={code}
        onChange={event => setCode(cleanCode(event.target.value))}
      />
      <Button appearance='primary' isDisabled={busy || code.length < 8} onClick={link}>
        Link site
      </Button>
      {result ? (
        <SectionMessage appearance={result.ok ? 'success' : 'error'}>
          <Text>{result.message}</Text>
        </SectionMessage>
      ) : null}
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
