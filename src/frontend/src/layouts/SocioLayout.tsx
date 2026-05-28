import { Outlet } from 'react-router-dom';
import { SocioMobile } from '@/layouts/SocioMobile';

/** Layout nested para rotas /socio/* dentro do shell global. */
export default function SocioLayout() {
  return (
    <SocioMobile>
      <Outlet />
    </SocioMobile>
  );
}
