import React, { useMemo } from 'react';
import * as THREE from 'three';
import { PhysicsParams } from '../types';
import { COLOR_B_FIELD, COLOR_E_FIELD, GRID_SIZE, ARROW_SPACING } from '../constants';

const FieldArrows: React.FC<{ params: PhysicsParams }> = ({ params }) => {
  const { eField, bField } = params;

  // Generate grid points
  const points = useMemo(() => {
    const temp = [];
    const offset = (GRID_SIZE * ARROW_SPACING) / 2;
    for (let x = 0; x <= GRID_SIZE; x+=2) {
      for (let z = 0; z <= GRID_SIZE; z+=2) {
        temp.push(new THREE.Vector3(
          x * ARROW_SPACING - offset, 
          0, 
          z * ARROW_SPACING - offset
        ));
      }
    }
    return temp;
  }, []);

  const eVector = new THREE.Vector3(eField.x, eField.y, eField.z);
  const bVector = new THREE.Vector3(bField.x, bField.y, bField.z);
  
  const eLength = eVector.length();
  const bLength = bVector.length();

  return (
    <group>
      {/* E Field Arrows */}
      {eLength > 0.1 && points.map((pt, i) => (
        <arrowHelper
          key={`e-${i}`}
          args={[eVector.clone().normalize(), pt, 1.5, COLOR_E_FIELD, 0.4, 0.2]}
        />
      ))}
      
      {/* B Field Arrows */}
      {bLength > 0.1 && points.map((pt, i) => (
        <arrowHelper
          key={`b-${i}`}
          args={[bVector.clone().normalize(), pt, 1.5, COLOR_B_FIELD, 0.4, 0.2]}
        />
      ))}
    </group>
  );
};

export default FieldArrows;
