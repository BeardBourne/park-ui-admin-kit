// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { css } from 'park-ui-admin-kit/css';
import { ScanFace } from 'lucide-react';

const page = css({ display: 'flex', flexDirection: 'column', h: '100vh' });
const hero = css({
  alignItems: 'center',
  bg: 'gray.solid.bg',
  color: 'gray.solid.fg',
  display: 'flex',
  flex: '1',
  flexDirection: 'column',
  justifyContent: 'center',
  textAlign: 'center',
});
const icon = css({ boxSize: '32', mb: '4' });
const title = css({ mb: '4', fontSize: '3xl' });
const subtitle = css({ opacity: '0.75', fontSize: 'lg' });

export function Ready() {
  return (
    <div className={page}>
      <div className={hero}>
        <ScanFace className={icon} />
        <h1 className={title}>Welcome to park-ui-admin-kit</h1>
        <div className={subtitle}>
          Your application is properly configured.
          <br />
          Now you can add a &lt;Resource&gt; as child of
          &lt;Admin&gt;&lt;/Admin&gt;
        </div>
      </div>
    </div>
  );
}
