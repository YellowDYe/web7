import { useState } from 'react';
import { X, Save } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { AddressAutocompleteInput } from './AddressAutocompleteInput';
import type { AddressComponents } from '../hooks/useGooglePlacesAutocomplete';
import { useCustomerAuth } from '../contexts/CustomerAuthContext';
import RestrictionSelector from '../../components/customers/RestrictionSelector';
import PostalCodeSearchDropdown from '../../components/customers/PostalCodeSearchDropdown';
import TaxRegimeDropdown from '../../components/customers/TaxRegimeDropdown';
import DelegacionDropdown from '../../components/customers/DelegacionDropdown';
import FamilyMembersList from '../../components/customers/FamilyMembersList';
import type { Customer } from '../../types/customer';
import { getCompatibleCfdiUses } from '../../types/facturamaConfig';
import { friendlyError } from '../utils/friendlyError';

function defaultCfdiUse(taxRegime: string, current?: string) {
  const options = getCompatibleCfdiUses(taxRegime || '');
  if (current && options.some((o) => o.key === current)) return current;
  return options.find((o) => o.key === 'G03')?.key || options[0]?.key || 'G03';
}

interface CustomerAccountEditModalProps {
  customer: Customer;
  onClose: () => void;
  onSave: () => void;
}

export function CustomerAccountEditModal({ customer, onClose, onSave }: CustomerAccountEditModalProps) {
  const { updateCustomerProfile } = useCustomerAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    first_name: customer.customer_name || '',
    last_name: customer.customer_lastname || '',
    phone: customer.customer_phone || '',
    street_address: customer.customer_street || '',
    address_number: customer.customer_street_number || '',
    interior_number: customer.customer_interior_number || '',
    colonia: customer.customer_colonia || '',
    delegacion: customer.customer_delegacion || '',
    postal_code: customer.customer_postal_code || '',
    delivery_instructions: customer.customer_delivery_instructions || '',
    restrictions: customer.customer_restrictions || [],
    rfc: customer.rfc || '',
    invoice_name: customer.billing_name || '',
    tax_regime: customer.tax_regime || '',
    cfdi_use: defaultCfdiUse(customer.tax_regime || '', customer.cfdi_use),
    billing_street: customer.billing_street || '',
    billing_exterior_number: customer.billing_exterior_number || '',
    billing_interior_number: customer.billing_interior_number || '',
    billing_postal_code: customer.billing_postal_code || '',
    billing_neighborhood: customer.billing_neighborhood || '',
    billing_municipality: customer.billing_municipality || '',
    billing_state: customer.billing_state || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // Map the simplified form field names to database column names
      const mappedData: Partial<Customer> = {
        customer_name: formData.first_name,
        customer_lastname: formData.last_name,
        customer_phone: formData.phone,
        customer_street: formData.street_address,
        customer_street_number: formData.address_number,
        customer_interior_number: formData.interior_number,
        customer_colonia: formData.colonia,
        customer_delegacion: formData.delegacion,
        customer_postal_code: formData.postal_code,
        customer_delivery_instructions: formData.delivery_instructions,
        customer_restrictions: formData.restrictions,
        rfc: formData.rfc || undefined,
        billing_name: formData.invoice_name || undefined,
        tax_regime: formData.tax_regime || undefined,
        cfdi_use: formData.cfdi_use,
        billing_street: formData.billing_street || undefined,
        billing_exterior_number: formData.billing_exterior_number || undefined,
        billing_interior_number: formData.billing_interior_number || undefined,
        billing_postal_code: formData.billing_postal_code || undefined,
        billing_neighborhood: formData.billing_neighborhood || undefined,
        billing_municipality: formData.billing_municipality || undefined,
        billing_state: formData.billing_state || undefined,
      };

      await updateCustomerProfile(mappedData);
      setSuccess('¡Perfil actualizado correctamente!');
      setTimeout(() => {
        onSave();
      }, 1500);
    } catch (err: any) {
      setError(friendlyError(err, 'No se pudo actualizar el perfil'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Editar perfil</h2>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-green-700 text-sm">
              {success}
            </div>
          )}

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Información personal</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre *
                </label>
                <input
                  type="text"
                  value={formData.first_name}
                  onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Apellidos *
                </label>
                <input
                  type="text"
                  value={formData.last_name}
                  onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Teléfono *
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Dirección de entrega</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Calle *
                  </label>
                  <AddressAutocompleteInput
                    value={formData.street_address}
                    onChange={(val) => setFormData({ ...formData, street_address: val })}
                    onAddressSelect={(components: AddressComponents) => {
                      setFormData((prev) => ({
                        ...prev,
                        street_address: components.street || prev.street_address,
                        address_number: components.streetNumber || prev.address_number,
                        colonia: components.colonia || prev.colonia,
                        postal_code: components.postalCode || prev.postal_code,
                      }));
                    }}
                    placeholder="Buscar dirección..."
                    required
                    className="!py-2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Número exterior *
                  </label>
                  <input
                    type="text"
                    value={formData.address_number}
                    onChange={(e) => setFormData({ ...formData, address_number: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Número interior
                </label>
                <input
                  type="text"
                  value={formData.interior_number}
                  onChange={(e) => setFormData({ ...formData, interior_number: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              <div>
                <PostalCodeSearchDropdown
                  selectedPostalCode={formData.postal_code}
                  onPostalCodeSelect={(code, neighborhood) => {
                    setFormData({
                      ...formData,
                      postal_code: code,
                      colonia: neighborhood || formData.colonia,
                    });
                  }}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Colonia *
                  </label>
                  <input
                    type="text"
                    value={formData.colonia}
                    onChange={(e) => setFormData({ ...formData, colonia: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <DelegacionDropdown
                    selectedDelegacion={formData.delegacion}
                    onDelegacionSelect={(value) => setFormData({ ...formData, delegacion: value })}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Instrucciones de entrega
                </label>
                <textarea
                  value={formData.delivery_instructions}
                  onChange={(e) => setFormData({ ...formData, delivery_instructions: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Restricciones alimenticias</h3>
            <RestrictionSelector
              selectedRestrictions={formData.restrictions}
              onRestrictionsChange={(restrictions) => setFormData({ ...formData, restrictions })}
            />
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Familiares</h3>
            <FamilyMembersList customerId={customer.id} />
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Información de facturación</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">RFC</label>
                <input
                  type="text"
                  value={formData.rfc}
                  onChange={(e) => setFormData({ ...formData, rfc: e.target.value.toUpperCase() })}
                  maxLength={13}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre o razón social
                </label>
                <input
                  type="text"
                  value={formData.invoice_name}
                  onChange={(e) => setFormData({ ...formData, invoice_name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              <div>
                <TaxRegimeDropdown
                  selectedRegime={formData.tax_regime}
                  onRegimeSelect={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      tax_regime: value,
                      cfdi_use: defaultCfdiUse(value, prev.cfdi_use),
                    }))
                  }
                />
              </div>

              <div>
                <label htmlFor="cfdi_use" className="block text-sm font-medium text-gray-700 mb-2">
                  Uso de CFDI <span className="text-red-500">*</span>
                </label>
                <select
                  id="cfdi_use"
                  value={formData.cfdi_use}
                  onChange={(e) => setFormData({ ...formData, cfdi_use: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-red-500 focus:border-transparent"
                >
                  {getCompatibleCfdiUses(formData.tax_regime).map((use) => (
                    <option key={use.key} value={use.key}>{use.label}</option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-gray-500">
                  {formData.tax_regime
                    ? 'Solo se muestran los usos válidos para tu régimen fiscal.'
                    : 'Elige tu régimen fiscal para ver solo los usos que te corresponden.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Calle (facturación)
                  </label>
                  <input
                    type="text"
                    value={formData.billing_street}
                    onChange={(e) => setFormData({ ...formData, billing_street: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Número exterior
                  </label>
                  <input
                    type="text"
                    value={formData.billing_exterior_number}
                    onChange={(e) => setFormData({ ...formData, billing_exterior_number: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Número interior
                </label>
                <input
                  type="text"
                  value={formData.billing_interior_number}
                  onChange={(e) => setFormData({ ...formData, billing_interior_number: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              <div>
                <PostalCodeSearchDropdown
                  selectedPostalCode={formData.billing_postal_code}
                  onPostalCodeSelect={(code, neighborhood) => {
                    setFormData({
                      ...formData,
                      billing_postal_code: code,
                      billing_neighborhood: neighborhood || formData.billing_neighborhood,
                    });
                  }}
                  required={false}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Colonia
                  </label>
                  <input
                    type="text"
                    value={formData.billing_neighborhood}
                    onChange={(e) => setFormData({ ...formData, billing_neighborhood: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Municipio o alcaldía
                  </label>
                  <input
                    type="text"
                    value={formData.billing_municipality}
                    onChange={(e) => setFormData({ ...formData, billing_municipality: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Estado
                </label>
                <input
                  type="text"
                  value={formData.billing_state}
                  onChange={(e) => setFormData({ ...formData, billing_state: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-6 border-t">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="flex-1"
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-red-600 hover:bg-red-700 text-white"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Guardando...
                </span>
              ) : (
                <span className="flex items-center justify-center">
                  <Save className="h-5 w-5 mr-2" />
                  Guardar cambios
                </span>
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
